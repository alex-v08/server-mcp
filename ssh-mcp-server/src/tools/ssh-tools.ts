import { z } from 'zod';
import { SSHConnectionManager } from '../utils/ssh-manager.js';
import { SecurityValidator } from '../utils/security.js';

// Schemas de validación
export const ConnectSSHSchema = z.object({
  host: z.string().min(1, 'Host es requerido'),
  port: z.number().int().min(1).max(65535).default(22),
  username: z.string().min(1, 'Username es requerido'),
  password: z.string().optional(),
  privateKey: z.string().optional(),
  passphrase: z.string().optional(),
}).refine(data => data.password || data.privateKey, {
  message: 'Password o privateKey son requeridos',
});

export const ExecuteCommandSchema = z.object({
  connectionId: z.string().min(1, 'Connection ID es requerido'),
  command: z.string().min(1, 'Comando es requerido'),
  timeout: z.number().optional(),
});

export const TransferFileSchema = z.object({
  connectionId: z.string().min(1, 'Connection ID es requerido'),
  operation: z.enum(['upload', 'download']),
  localPath: z.string().min(1, 'Local path es requerido'),
  remotePath: z.string().min(1, 'Remote path es requerido'),
});

export const ListFilesSchema = z.object({
  connectionId: z.string().min(1, 'Connection ID es requerido'),
  path: z.string().default('/'),
  details: z.boolean().default(false),
});

export const SystemInfoSchema = z.object({
  connectionId: z.string().min(1, 'Connection ID es requerido'),
  includeProcesses: z.boolean().default(false),
});

// Manager global de conexiones SSH
export const sshManager = new SSHConnectionManager();

// Implementación de herramientas SSH
export class SSHTools {
  
  // Conectar a servidor SSH
  static async connectSSH(params: z.infer<typeof ConnectSSHSchema>) {
    try {
      // Validar parámetros de conexión
      SecurityValidator.validateConnectionParams(params.host, params.username, params.port);
      
      const connectionId = await sshManager.createConnection({
        host: params.host,
        port: params.port,
        username: params.username,
        password: params.password,
        privateKey: params.privateKey,
        passphrase: params.passphrase,
        timeout: 20000,
        keepaliveInterval: 30000,
      });
      
      return {
        success: true,
        connectionId,
        message: `Conectado exitosamente a ${params.username}@${params.host}:${params.port}`,
        host: params.host,
        username: params.username,
        port: params.port,
      };
    } catch (error) {
      throw new Error(`Error conectando SSH: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Ejecutar comando remoto
  static async executeCommand(params: z.infer<typeof ExecuteCommandSchema>) {
    try {
      const result = await sshManager.executeCommand(params.connectionId, params.command);
      
      return {
        success: result.exitCode === 0,
        command: result.command,
        stdout: result.stdout,
        stderr: result.stderr,
        exitCode: result.exitCode,
        executionTime: result.executionTime,
        timestamp: result.timestamp,
        readOnly: SecurityValidator.isCommandRead0nly(params.command),
      };
    } catch (error) {
      throw new Error(`Error ejecutando comando: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Listar archivos y directorios
  static async listFiles(params: z.infer<typeof ListFilesSchema>) {
    try {
      const command = params.details 
        ? `ls -la "${params.path}"` 
        : `ls -1 "${params.path}"`;
      
      const result = await sshManager.executeCommand(params.connectionId, command);
      
      if (result.exitCode !== 0) {
        throw new Error(`Error listando archivos: ${result.stderr}`);
      }
      
      const files = result.stdout
        .split('\\n')
        .filter(line => line.trim().length > 0)
        .map(line => {
          if (params.details) {
            // Parsear output de ls -la
            const parts = line.trim().split(/\\s+/);
            if (parts.length >= 9) {
              return {
                permissions: parts[0],
                links: parts[1],
                owner: parts[2],
                group: parts[3],
                size: parseInt(parts[4]) || 0,
                date: `${parts[5]} ${parts[6]} ${parts[7]}`,
                name: parts.slice(8).join(' '),
                type: parts[0].startsWith('d') ? 'directory' : 
                      parts[0].startsWith('l') ? 'symlink' : 'file',
              };
            }
          }
          return {
            name: line.trim(),
            type: 'unknown',
          };
        })
        .filter(file => file.name && !file.name.startsWith('total '));
      
      return {
        success: true,
        path: params.path,
        files,
        count: files.length,
        executionTime: result.executionTime,
      };
    } catch (error) {
      throw new Error(`Error listando archivos: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Obtener información del sistema
  static async getSystemInfo(params: z.infer<typeof SystemInfoSchema>) {
    try {
      const commands = [
        'hostname',
        'uname -a',
        'uptime',
        'free -h',
        'df -h',
        'cat /proc/loadavg',
      ];
      
      if (params.includeProcesses) {
        commands.push('ps aux --sort=-%cpu | head -10');
      }
      
      const results = await Promise.all(
        commands.map(cmd => sshManager.executeCommand(params.connectionId, cmd))
      );
      
      const [hostname, uname, uptime, memory, disk, loadavg, processes] = results;
      
      // Parsear información del sistema
      const systemInfo = {
        hostname: hostname.stdout.trim(),
        platform: uname.stdout.trim(),
        uptime: uptime.stdout.trim(),
        memory: this.parseMemoryInfo(memory.stdout),
        disk: this.parseDiskInfo(disk.stdout),
        loadAverage: loadavg.stdout.trim().split(' ').slice(0, 3),
        processes: processes ? this.parseProcessInfo(processes.stdout) : undefined,
        timestamp: new Date().toISOString(),
      };
      
      return {
        success: true,
        systemInfo,
        executionTime: results.reduce((sum, r) => sum + r.executionTime, 0),
      };
    } catch (error) {
      throw new Error(`Error obteniendo información del sistema: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Transferir archivo
  static async transferFile(params: z.infer<typeof TransferFileSchema>) {
    try {
      if (params.operation === 'upload') {
        await sshManager.uploadFile(params.connectionId, params.localPath, params.remotePath);
        return {
          success: true,
          operation: 'upload',
          localPath: params.localPath,
          remotePath: params.remotePath,
          message: 'Archivo subido exitosamente',
        };
      } else {
        await sshManager.downloadFile(params.connectionId, params.remotePath, params.localPath);
        return {
          success: true,
          operation: 'download',
          localPath: params.localPath,
          remotePath: params.remotePath,
          message: 'Archivo descargado exitosamente',
        };
      }
    } catch (error) {
      throw new Error(`Error transfiriendo archivo: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Cerrar conexión SSH
  static async disconnectSSH(params: { connectionId: string }) {
    try {
      await sshManager.closeConnection(params.connectionId);
      return {
        success: true,
        connectionId: params.connectionId,
        message: 'Conexión cerrada exitosamente',
      };
    } catch (error) {
      throw new Error(`Error cerrando conexión: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Listar conexiones activas
  static async listConnections() {
    try {
      const connections = sshManager.getActiveConnections();
      
      return {
        success: true,
        connections: connections.map(conn => ({
          id: conn.id,
          host: conn.config.host,
          username: conn.config.username,
          port: conn.config.port,
          isConnected: conn.isConnected,
          createdAt: new Date(conn.createdAt).toISOString(),
          lastUsed: new Date(conn.lastUsed).toISOString(),
        })),
        count: connections.length,
      };
    } catch (error) {
      throw new Error(`Error listando conexiones: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Utilidades privadas
  private static parseMemoryInfo(memoryOutput: string) {
    const lines = memoryOutput.split('\\n');
    const memLine = lines.find(line => line.startsWith('Mem:'));
    
    if (memLine) {
      const parts = memLine.split(/\\s+/);
      return {
        total: parts[1] || 'N/A',
        used: parts[2] || 'N/A',
        free: parts[3] || 'N/A',
        available: parts[6] || 'N/A',
      };
    }
    
    return { total: 'N/A', used: 'N/A', free: 'N/A', available: 'N/A' };
  }
  
  private static parseDiskInfo(diskOutput: string) {
    const lines = diskOutput.split('\\n').slice(1); // Skip header
    
    return lines
      .filter(line => line.trim().length > 0)
      .map(line => {
        const parts = line.split(/\\s+/);
        return {
          filesystem: parts[0] || 'N/A',
          size: parts[1] || 'N/A',
          used: parts[2] || 'N/A',
          available: parts[3] || 'N/A',
          usePercent: parts[4] || 'N/A',
          mountpoint: parts[5] || 'N/A',
        };
      });
  }
  
  private static parseProcessInfo(processOutput: string) {
    const lines = processOutput.split('\\n').slice(1); // Skip header
    
    return lines
      .filter(line => line.trim().length > 0)
      .slice(0, 10) // Top 10 processes
      .map(line => {
        const parts = line.trim().split(/\\s+/);
        return {
          user: parts[0] || 'N/A',
          pid: parts[1] || 'N/A',
          cpu: parts[2] || 'N/A',
          memory: parts[3] || 'N/A',
          command: parts.slice(10).join(' ') || 'N/A',
        };
      });
  }
}

// Definiciones de herramientas para MCP
export const sshToolDefinitions = [
  {
    name: 'ssh_connect',
    description: 'Conectar a un servidor SSH remoto',
    inputSchema: {
      type: 'object',
      properties: {
        host: {
          type: 'string',
          description: 'Dirección IP o hostname del servidor',
        },
        port: {
          type: 'number',
          description: 'Puerto SSH (default: 22)',
          default: 22,
        },
        username: {
          type: 'string',
          description: 'Nombre de usuario para la conexión',
        },
        password: {
          type: 'string',
          description: 'Contraseña (alternativa a privateKey)',
        },
        privateKey: {
          type: 'string',
          description: 'Clave privada SSH (alternativa a password)',
        },
        passphrase: {
          type: 'string',
          description: 'Passphrase para la clave privada (opcional)',
        },
      },
      required: ['host', 'username'],
    },
  },
  {
    name: 'ssh_execute',
    description: 'Ejecutar comando en servidor SSH remoto',
    inputSchema: {
      type: 'object',
      properties: {
        connectionId: {
          type: 'string',
          description: 'ID de la conexión SSH activa',
        },
        command: {
          type: 'string',
          description: 'Comando a ejecutar en el servidor remoto',
        },
        timeout: {
          type: 'number',
          description: 'Timeout en milisegundos (opcional)',
        },
      },
      required: ['connectionId', 'command'],
    },
  },
  {
    name: 'ssh_list_files',
    description: 'Listar archivos y directorios en el servidor remoto',
    inputSchema: {
      type: 'object',
      properties: {
        connectionId: {
          type: 'string',
          description: 'ID de la conexión SSH activa',
        },
        path: {
          type: 'string',
          description: 'Ruta del directorio a listar',
          default: '/',
        },
        details: {
          type: 'boolean',
          description: 'Incluir detalles como permisos, propietario, etc.',
          default: false,
        },
      },
      required: ['connectionId'],
    },
  },
  {
    name: 'ssh_system_info',
    description: 'Obtener información del sistema del servidor remoto',
    inputSchema: {
      type: 'object',
      properties: {
        connectionId: {
          type: 'string',
          description: 'ID de la conexión SSH activa',
        },
        includeProcesses: {
          type: 'boolean',
          description: 'Incluir información de procesos',
          default: false,
        },
      },
      required: ['connectionId'],
    },
  },
  {
    name: 'ssh_transfer_file',
    description: 'Transferir archivos entre local y servidor remoto',
    inputSchema: {
      type: 'object',
      properties: {
        connectionId: {
          type: 'string',
          description: 'ID de la conexión SSH activa',
        },
        operation: {
          type: 'string',
          enum: ['upload', 'download'],
          description: 'Tipo de transferencia',
        },
        localPath: {
          type: 'string',
          description: 'Ruta del archivo local',
        },
        remotePath: {
          type: 'string',
          description: 'Ruta del archivo remoto',
        },
      },
      required: ['connectionId', 'operation', 'localPath', 'remotePath'],
    },
  },
  {
    name: 'ssh_disconnect',
    description: 'Cerrar conexión SSH',
    inputSchema: {
      type: 'object',
      properties: {
        connectionId: {
          type: 'string',
          description: 'ID de la conexión SSH a cerrar',
        },
      },
      required: ['connectionId'],
    },
  },
  {
    name: 'ssh_list_connections',
    description: 'Listar todas las conexiones SSH activas',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];