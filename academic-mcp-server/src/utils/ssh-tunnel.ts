import { spawn, ChildProcess } from 'child_process';
import { logger } from './logger.js';

export interface SSHTunnelConfig {
  host: string;
  port: number;
  username: string;
  password: string;
  localPort: number;
  remoteHost: string;
  remotePort: number;
}

export class SSHTunnel {
  private process: ChildProcess | null = null;
  private config: SSHTunnelConfig;
  private isConnected: boolean = false;

  constructor(config: SSHTunnelConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    if (this.isConnected) {
      logger.info('SSH tunnel already connected');
      return;
    }

    return new Promise((resolve, reject) => {
      const {
        host,
        port,
        username,
        password,
        localPort,
        remoteHost,
        remotePort
      } = this.config;

      // Build SSH command with sshpass for password authentication
      const command = 'sshpass';
      const args = [
        '-p', password,
        'ssh',
        '-o', 'StrictHostKeyChecking=no',
        '-o', 'UserKnownHostsFile=/dev/null',
        '-o', 'ServerAliveInterval=60',
        '-o', 'ServerAliveCountMax=3',
        '-L', `${localPort}:${remoteHost}:${remotePort}`,
        `${username}@${host}`,
        '-p', port.toString(),
        '-N' // Don't execute remote command, just forward ports
      ];

      logger.info('Starting SSH tunnel...', {
        host,
        port,
        username,
        localPort,
        remoteHost,
        remotePort
      });

      this.process = spawn(command, args);

      this.process.on('spawn', () => {
        logger.info('SSH tunnel process spawned');
        // Give it a moment to establish connection
        setTimeout(() => {
          this.isConnected = true;
          logger.info('SSH tunnel established successfully');
          resolve();
        }, 2000);
      });

      this.process.on('error', (error) => {
        logger.error('SSH tunnel process error:', error);
        this.isConnected = false;
        reject(new Error(`SSH tunnel failed: ${error.message}`));
      });

      this.process.on('exit', (code, signal) => {
        logger.warn('SSH tunnel process exited', { code, signal });
        this.isConnected = false;
      });

      this.process.stderr?.on('data', (data) => {
        const message = data.toString();
        if (message.includes('Permission denied') || message.includes('Connection refused')) {
          logger.error('SSH tunnel authentication/connection failed:', message);
          reject(new Error(`SSH tunnel failed: ${message}`));
        } else {
          logger.debug('SSH tunnel stderr:', message);
        }
      });

      this.process.stdout?.on('data', (data) => {
        logger.debug('SSH tunnel stdout:', data.toString());
      });
    });
  }

  async disconnect(): Promise<void> {
    if (this.process && this.isConnected) {
      logger.info('Disconnecting SSH tunnel...');
      
      this.process.kill('SIGTERM');
      
      // Wait for graceful shutdown
      await new Promise<void>((resolve) => {
        if (this.process) {
          this.process.on('exit', () => {
            this.isConnected = false;
            logger.info('SSH tunnel disconnected');
            resolve();
          });
          
          // Force kill if not terminated within 5 seconds
          setTimeout(() => {
            if (this.process && this.isConnected) {
              this.process.kill('SIGKILL');
              this.isConnected = false;
              logger.warn('SSH tunnel force killed');
              resolve();
            }
          }, 5000);
        } else {
          resolve();
        }
      });
    }
  }

  isActive(): boolean {
    return this.isConnected && this.process !== null && !this.process.killed;
  }

  getConfig(): SSHTunnelConfig {
    return { ...this.config };
  }
}

// Global tunnel instance
let tunnelInstance: SSHTunnel | null = null;

export async function createSSHTunnel(): Promise<SSHTunnel> {
  if (tunnelInstance && tunnelInstance.isActive()) {
    return tunnelInstance;
  }

  const config: SSHTunnelConfig = {
    host: process.env.SSH_TUNNEL_HOST || '186.189.224.80',
    port: parseInt(process.env.SSH_TUNNEL_PORT || '30009'),
    username: process.env.SSH_TUNNEL_USER || 'federico',
    password: process.env.SSH_TUNNEL_PASSWORD || 'F3d3_L1nux.1k',
    localPort: parseInt(process.env.SSH_LOCAL_PORT_DB || '15432'),
    remoteHost: process.env.SSH_REMOTE_DB_HOST || '192.168.4.114',
    remotePort: parseInt(process.env.SSH_REMOTE_DB_PORT || '5432')
  };

  tunnelInstance = new SSHTunnel(config);
  await tunnelInstance.connect();
  
  return tunnelInstance;
}

export async function getOrCreateTunnel(): Promise<SSHTunnel> {
  if (tunnelInstance && tunnelInstance.isActive()) {
    return tunnelInstance;
  }
  
  return await createSSHTunnel();
}

export async function closeTunnel(): Promise<void> {
  if (tunnelInstance) {
    await tunnelInstance.disconnect();
    tunnelInstance = null;
  }
}

// Auto-cleanup on process exit
process.on('exit', () => {
  if (tunnelInstance) {
    tunnelInstance.disconnect();
  }
});

process.on('SIGINT', () => {
  if (tunnelInstance) {
    tunnelInstance.disconnect();
  }
  process.exit(0);
});

process.on('SIGTERM', () => {
  if (tunnelInstance) {
    tunnelInstance.disconnect();
  }
  process.exit(0);
});