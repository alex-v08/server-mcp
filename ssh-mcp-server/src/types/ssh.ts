// Tipos para el servidor SSH MCP
export interface SSHConnectionConfig {
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
  passphrase?: string;
  timeout?: number;
  keepaliveInterval?: number;
}

export interface SSHConnection {
  id: string;
  config: SSHConnectionConfig;
  isConnected: boolean;
  lastUsed: number;
  createdAt: number;
}

export interface CommandResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  executionTime: number;
  command: string;
  timestamp: string;
}

export interface SystemInfo {
  hostname: string;
  platform: string;
  architecture: string;
  uptime: string;
  memory: {
    total: string;
    free: string;
    used: string;
  };
  disk: Array<{
    filesystem: string;
    size: string;
    used: string;
    available: string;
    mountpoint: string;
  }>;
  processes: number;
  loadAverage: string[];
}

export interface FileInfo {
  name: string;
  type: 'file' | 'directory' | 'symlink';
  size: number;
  permissions: string;
  owner: string;
  group: string;
  modified: string;
  path: string;
}

export interface AuditLogEntry {
  timestamp: string;
  connectionId: string;
  host: string;
  username: string;
  command: string;
  success: boolean;
  error?: string;
  executionTime: number;
}

export interface SecurityConfig {
  allowedCommands: string[];
  allowedPaths: string[];
  maxConnections: number;
  connectionTimeout: number;
  commandTimeout: number;
  enableAuditLog: boolean;
  maxRequestsPerMinute: number;
}