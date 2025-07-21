import { Client as SSHClient, ConnectConfig } from 'ssh2';
import { SSHConnection, SSHConnectionConfig, CommandResult } from '../types/ssh.js';
import { SecurityValidator } from './security.js';
import { AuditLogger } from './audit-logger.js';

export class SSHConnectionManager {
  private connections = new Map<string, { client: SSHClient; config: SSHConnectionConfig }>();
  private connectionPool = new Map<string, SSHConnection>();
  private maxConnections: number;
  
  constructor(maxConnections: number = 5) {
    this.maxConnections = maxConnections;
  }
  
  // Crear conexión SSH
  async createConnection(config: SSHConnectionConfig): Promise<string> {
    if (this.connections.size >= this.maxConnections) {
      throw new Error(`Máximo de ${this.maxConnections} conexiones alcanzado`);
    }
    
    const connectionId = `ssh_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Validar configuración
    this.validateConnectionConfig(config);
    
    const client = new SSHClient();
    
    return new Promise((resolve, reject) => {
      const connectConfig: ConnectConfig = {
        host: config.host,
        port: config.port,
        username: config.username,
        password: config.password,
        privateKey: config.privateKey,
        passphrase: config.passphrase,
        readyTimeout: config.timeout || 20000,
        keepaliveInterval: config.keepaliveInterval || 30000,
        algorithms: {
          kex: ['ecdh-sha2-nistp256', 'ecdh-sha2-nistp384', 'diffie-hellman-group14-sha256'],
          cipher: ['aes128-ctr', 'aes192-ctr', 'aes256-ctr'],
          serverHostKey: ['rsa-sha2-512', 'rsa-sha2-256', 'ssh-rsa'],
          hmac: ['hmac-sha2-256', 'hmac-sha2-512']
        }
      };
      
      client.on('ready', () => {
        this.connections.set(connectionId, { client, config });
        
        const connection: SSHConnection = {
          id: connectionId,
          config,
          isConnected: true,
          lastUsed: Date.now(),
          createdAt: Date.now()
        };
        
        this.connectionPool.set(connectionId, connection);
        
        console.error(`✅ Conexión SSH establecida: ${config.username}@${config.host}:${config.port}`);
        resolve(connectionId);
      });
      
      client.on('error', (err) => {
        console.error(`❌ Error de conexión SSH: ${err.message}`);
        reject(new Error(`Error conectando a ${config.host}: ${err.message}`));
      });
      
      client.on('close', () => {
        this.connections.delete(connectionId);
        const connection = this.connectionPool.get(connectionId);
        if (connection) {
          connection.isConnected = false;
          this.connectionPool.set(connectionId, connection);
        }
        console.error(`🔌 Conexión SSH cerrada: ${connectionId}`);
      });
      
      client.connect(connectConfig);
    });
  }
  
  // Ejecutar comando remoto
  async executeCommand(connectionId: string, command: string): Promise<CommandResult> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error(`Conexión no encontrada: ${connectionId}`);
    }
    
    // Validar comando
    SecurityValidator.validateCommand(command);
    
    // Actualizar último uso
    const poolConnection = this.connectionPool.get(connectionId);
    if (poolConnection) {
      poolConnection.lastUsed = Date.now();
      this.connectionPool.set(connectionId, poolConnection);
    }
    
    const startTime = Date.now();
    
    return new Promise((resolve, reject) => {
      connection.client.exec(command, (err, stream) => {
        if (err) {
          const error = new Error(`Error ejecutando comando: ${err.message}`);
          
          // Log de auditoría
          AuditLogger.logCommand({
            timestamp: new Date().toISOString(),
            connectionId,
            host: connection.config.host,
            username: connection.config.username,
            command,
            success: false,
            error: error.message,
            executionTime: Date.now() - startTime
          });
          
          reject(error);
          return;
        }
        
        let stdout = '';
        let stderr = '';
        
        stream.on('close', (exitCode: number) => {
          const executionTime = Date.now() - startTime;
          const result: CommandResult = {
            stdout: stdout.trim(),
            stderr: stderr.trim(),
            exitCode,
            executionTime,
            command,
            timestamp: new Date().toISOString()
          };
          
          // Log de auditoría
          AuditLogger.logCommand({
            timestamp: new Date().toISOString(),
            connectionId,
            host: connection.config.host,
            username: connection.config.username,
            command,
            success: exitCode === 0,
            error: exitCode !== 0 ? stderr : undefined,
            executionTime
          });
          
          resolve(result);
        });
        
        stream.on('data', (data: Buffer) => {
          stdout += data.toString();
        });
        
        stream.stderr.on('data', (data: Buffer) => {
          stderr += data.toString();
        });
        
        // Timeout para comandos largos
        const timeout = setTimeout(() => {
          stream.signal('KILL');
          reject(new Error('Comando timeout'));
        }, 60000);
        
        stream.on('close', () => {
          clearTimeout(timeout);
        });
      });
    });
  }
  
  // Transferir archivo
  async uploadFile(connectionId: string, localPath: string, remotePath: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error(`Conexión no encontrada: ${connectionId}`);
    }
    
    // Validar paths
    SecurityValidator.validatePath(remotePath);
    
    return new Promise((resolve, reject) => {
      connection.client.sftp((err, sftp) => {
        if (err) {
          reject(new Error(`Error SFTP: ${err.message}`));
          return;
        }
        
        sftp.fastPut(localPath, remotePath, (err) => {
          if (err) {
            reject(new Error(`Error subiendo archivo: ${err.message}`));
          } else {
            resolve();
          }
        });
      });
    });
  }
  
  // Descargar archivo
  async downloadFile(connectionId: string, remotePath: string, localPath: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (!connection) {
      throw new Error(`Conexión no encontrada: ${connectionId}`);
    }
    
    // Validar paths
    SecurityValidator.validatePath(remotePath);
    
    return new Promise((resolve, reject) => {
      connection.client.sftp((err, sftp) => {
        if (err) {
          reject(new Error(`Error SFTP: ${err.message}`));
          return;
        }
        
        sftp.fastGet(remotePath, localPath, (err) => {
          if (err) {
            reject(new Error(`Error descargando archivo: ${err.message}`));
          } else {
            resolve();
          }
        });
      });
    });
  }
  
  // Cerrar conexión
  async closeConnection(connectionId: string): Promise<void> {
    const connection = this.connections.get(connectionId);
    if (connection) {
      connection.client.end();
      this.connections.delete(connectionId);
      
      const poolConnection = this.connectionPool.get(connectionId);
      if (poolConnection) {
        poolConnection.isConnected = false;
        this.connectionPool.set(connectionId, poolConnection);
      }
    }
  }
  
  // Listar conexiones activas
  getActiveConnections(): SSHConnection[] {
    return Array.from(this.connectionPool.values()).filter(conn => conn.isConnected);
  }
  
  // Limpiar conexiones inactivas
  cleanupInactiveConnections(maxIdleTime: number = 300000): void {
    const now = Date.now();
    
    for (const [id, connection] of this.connectionPool.entries()) {
      if (connection.isConnected && (now - connection.lastUsed) > maxIdleTime) {
        console.error(`🧹 Cerrando conexión inactiva: ${id}`);
        this.closeConnection(id);
      }
    }
  }
  
  private validateConnectionConfig(config: SSHConnectionConfig): void {
    if (!config.host || !config.username) {
      throw new Error('Host y username son requeridos');
    }
    
    if (!config.password && !config.privateKey) {
      throw new Error('Password o private key son requeridos');
    }
    
    if (config.port && (config.port < 1 || config.port > 65535)) {
      throw new Error('Puerto debe estar entre 1 y 65535');
    }
  }
}