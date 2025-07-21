import { SecurityConfig } from '../types/ssh.js';

export class SecurityValidator {
  private static config: SecurityConfig = {
    allowedCommands: [
      'ls', 'pwd', 'whoami', 'df', 'free', 'ps', 'top', 'htop',
      'systemctl', 'service', 'cat', 'tail', 'head', 'grep', 'find',
      'chmod', 'chown', 'mkdir', 'rmdir', 'cp', 'mv', 'rm',
      'tar', 'gzip', 'gunzip', 'zip', 'unzip',
      'curl', 'wget', 'ping', 'netstat', 'ss',
      'uname', 'lscpu', 'lsblk', 'mount', 'umount'
    ],
    allowedPaths: ['/home', '/var/log', '/etc', '/opt', '/usr', '/tmp'],
    maxConnections: 5,
    connectionTimeout: 30000,
    commandTimeout: 60000,
    enableAuditLog: true,
    maxRequestsPerMinute: 60
  };
  
  static updateConfig(newConfig: Partial<SecurityConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }
  
  static validateCommand(command: string): void {
    if (!command || command.trim().length === 0) {
      throw new Error('Comando vacío no permitido');
    }
    
    // Comando base (primera palabra)
    const baseCommand = command.trim().split(' ')[0];
    
    // Verificar si el comando está en la lista permitida
    if (!this.config.allowedCommands.includes(baseCommand)) {
      throw new Error(`Comando no permitido: ${baseCommand}`);
    }
    
    // Verificar patrones peligrosos
    const dangerousPatterns = [
      /[;&|`$()]/,  // Caracteres de shell peligrosos
      /\.\./,       // Path traversal
      /\/dev\/null/, // Redirecciones peligrosas
      />/,          // Redirecciones de salida
      /<[^>]*>/,    // Redirecciones de entrada
      /sudo/i,      // Comandos de escalación
      /su\s/i,      // Switch user
      /passwd/i,    // Cambio de contraseña
      /adduser/i,   // Agregar usuarios
      /userdel/i,   // Eliminar usuarios
      /crontab/i,   // Tareas programadas
      /iptables/i,  // Firewall
      /reboot/i,    // Reinicio
      /shutdown/i,  // Apagado
      /halt/i,      // Detener sistema
      /init/i,      // Init system
      /systemd/i,   // Systemd directo
    ];
    
    for (const pattern of dangerousPatterns) {
      if (pattern.test(command)) {
        throw new Error(`Comando contiene patrón no permitido: ${pattern}`);
      }
    }
    
    // Validar longitud del comando
    if (command.length > 1000) {
      throw new Error('Comando demasiado largo');
    }
  }
  
  static validatePath(filePath: string): void {
    if (!filePath || filePath.trim().length === 0) {
      throw new Error('Path vacío no permitido');
    }
    
    // Verificar path traversal
    if (filePath.includes('..')) {
      throw new Error('Path traversal no permitido');
    }
    
    // Verificar caracteres peligrosos
    const dangerousChars = /[<>:"|?*;`$()]/;
    if (dangerousChars.test(filePath)) {
      throw new Error('Path contiene caracteres peligrosos');
    }
    
    // Verificar que el path esté en rutas permitidas
    const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
    const isAllowed = this.config.allowedPaths.some(allowedPath => 
      normalizedPath.startsWith(allowedPath)
    );
    
    if (!isAllowed) {
      throw new Error(`Path no permitido: ${filePath}`);
    }
    
    // Verificar paths del sistema críticos
    const systemPaths = [
      '/etc/passwd',
      '/etc/shadow',
      '/etc/sudoers',
      '/root',
      '/boot',
      '/sys',
      '/proc'
    ];
    
    const isDangerousPath = systemPaths.some(dangerous => 
      normalizedPath.startsWith(dangerous)
    );
    
    if (isDangerousPath) {
      throw new Error(`Path del sistema no permitido: ${filePath}`);
    }
  }
  
  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remover < y >
      .replace(/[;&|`$()]/g, '') // Remover caracteres de shell
      .trim();
  }
  
  static validateConnectionParams(host: string, username: string, port: number): void {
    // Validar host
    if (!host || host.trim().length === 0) {
      throw new Error('Host es requerido');
    }
    
    // Validar que no sea localhost/127.0.0.1 a menos que esté explícitamente permitido
    const localhostPatterns = ['localhost', '127.0.0.1', '::1'];
    if (localhostPatterns.includes(host.toLowerCase())) {
      throw new Error('Conexiones localhost no permitidas por seguridad');
    }
    
    // Validar formato de host (IP o hostname)
    const ipPattern = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
    const hostnamePattern = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!ipPattern.test(host) && !hostnamePattern.test(host)) {
      throw new Error('Formato de host inválido');
    }
    
    // Validar username
    if (!username || username.trim().length === 0) {
      throw new Error('Username es requerido');
    }
    
    if (username.length > 32) {
      throw new Error('Username demasiado largo');
    }
    
    const usernamePattern = /^[a-zA-Z0-9_-]+$/;
    if (!usernamePattern.test(username)) {
      throw new Error('Username contiene caracteres inválidos');
    }
    
    // Validar puerto
    if (port < 1 || port > 65535) {
      throw new Error('Puerto debe estar entre 1 y 65535');
    }
  }
  
  static isCommandRead0nly(command: string): boolean {
    const readOnlyCommands = [
      'ls', 'pwd', 'whoami', 'df', 'free', 'ps', 'top', 'htop',
      'cat', 'tail', 'head', 'grep', 'find', 'uname', 'lscpu',
      'lsblk', 'mount', 'netstat', 'ss', 'ping'
    ];
    
    const baseCommand = command.trim().split(' ')[0];
    return readOnlyCommands.includes(baseCommand);
  }
  
  static validateFileUpload(filename: string, size: number): void {
    // Validar extensiones permitidas
    const allowedExtensions = [
      '.txt', '.log', '.conf', '.cfg', '.ini', '.json', '.xml', '.yaml', '.yml',
      '.sh', '.py', '.js', '.ts', '.sql', '.md', '.csv'
    ];
    
    const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
    if (!allowedExtensions.includes(extension)) {
      throw new Error(`Extensión de archivo no permitida: ${extension}`);
    }
    
    // Validar tamaño (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (size > maxSize) {
      throw new Error(`Archivo demasiado grande. Máximo: ${maxSize / 1024 / 1024}MB`);
    }
    
    // Validar nombre de archivo
    const dangerousNames = /[<>:"|?*;`$()]/;
    if (dangerousNames.test(filename)) {
      throw new Error('Nombre de archivo contiene caracteres peligrosos');
    }
  }
}