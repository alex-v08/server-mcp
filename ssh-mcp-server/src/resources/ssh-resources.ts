import { sshManager } from '../tools/ssh-tools.js';
import { AuditLogger } from '../utils/audit-logger.js';

export class SSHResources {
  
  // Obtener información de conexiones activas
  static async getConnections() {
    try {
      const connections = sshManager.getActiveConnections();
      
      return {
        uri: 'ssh://connections',
        name: 'Conexiones SSH Activas',
        description: 'Lista de todas las conexiones SSH actualmente activas',
        mimeType: 'application/json',
        text: JSON.stringify({
          connections: connections.map(conn => ({
            id: conn.id,
            host: conn.config.host,
            username: conn.config.username,
            port: conn.config.port,
            isConnected: conn.isConnected,
            createdAt: new Date(conn.createdAt).toISOString(),
            lastUsed: new Date(conn.lastUsed).toISOString(),
            idleTime: Date.now() - conn.lastUsed
          })),
          total: connections.length,
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error) {
      throw new Error(`Error obteniendo conexiones: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Obtener logs de auditoría
  static async getAuditLogs(limit: number = 50) {
    try {
      const logs = await AuditLogger.getAuditLogs(limit);
      
      return {
        uri: `ssh://audit-logs?limit=${limit}`,
        name: 'Logs de Auditoría SSH',
        description: `Últimos ${limit} logs de auditoría de comandos SSH ejecutados`,
        mimeType: 'application/json',
        text: JSON.stringify({
          logs,
          count: logs.length,
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error) {
      throw new Error(`Error obteniendo logs de auditoría: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Obtener estadísticas de auditoría
  static async getAuditStats() {
    try {
      const stats = await AuditLogger.getAuditStats();
      
      return {
        uri: 'ssh://audit-stats',
        name: 'Estadísticas de Auditoría SSH',
        description: 'Estadísticas generales de uso y actividad SSH',
        mimeType: 'application/json',
        text: JSON.stringify({
          ...stats,
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error) {
      throw new Error(`Error obteniendo estadísticas: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Obtener información de conexión específica
  static async getConnectionInfo(connectionId: string) {
    try {
      const connections = sshManager.getActiveConnections();
      const connection = connections.find(conn => conn.id === connectionId);
      
      if (!connection) {
        throw new Error(`Conexión no encontrada: ${connectionId}`);
      }
      
      return {
        uri: `ssh://connection/${connectionId}`,
        name: `Información de Conexión ${connectionId}`,
        description: `Detalles de la conexión SSH ${connectionId}`,
        mimeType: 'application/json',
        text: JSON.stringify({
          connection: {
            id: connection.id,
            host: connection.config.host,
            username: connection.config.username,
            port: connection.config.port,
            isConnected: connection.isConnected,
            createdAt: new Date(connection.createdAt).toISOString(),
            lastUsed: new Date(connection.lastUsed).toISOString(),
            idleTime: Date.now() - connection.lastUsed,
            uptimeMinutes: Math.floor((Date.now() - connection.createdAt) / 60000)
          },
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error) {
      throw new Error(`Error obteniendo información de conexión: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  
  // Obtener guía de comandos seguros
  static async getSecurityGuide() {
    try {
      const guide = {
        allowedCommands: {
          navigation: ['ls', 'pwd', 'cd'],
          systemInfo: ['whoami', 'df', 'free', 'ps', 'top', 'uname', 'lscpu'],
          fileOperations: ['cat', 'tail', 'head', 'grep', 'find'],
          fileManagement: ['chmod', 'chown', 'mkdir', 'rmdir', 'cp', 'mv', 'rm'],
          archives: ['tar', 'gzip', 'gunzip', 'zip', 'unzip'],
          network: ['curl', 'wget', 'ping', 'netstat', 'ss'],
          services: ['systemctl', 'service']
        },
        securityFeatures: [
          'Validación de comandos contra lista permitida',
          'Detección de patrones peligrosos en comandos',
          'Validación de paths para prevenir path traversal',
          'Auditoría completa de todos los comandos ejecutados',
          'Límites de conexiones concurrentes',
          'Timeouts automáticos para comandos',
          'Validación de credenciales SSH'
        ],
        bestPractices: [
          'Usar autenticación con claves SSH en lugar de contraseñas',
          'Limitar permisos del usuario SSH en el servidor remoto',
          'Revisar regularmente los logs de auditoría',
          'Cerrar conexiones cuando no se usen',
          'Mantener actualizadas las claves SSH'
        ]
      };
      
      return {
        uri: 'ssh://security-guide',
        name: 'Guía de Seguridad SSH',
        description: 'Comandos permitidos y mejores prácticas de seguridad',
        mimeType: 'application/json',
        text: JSON.stringify(guide, null, 2)
      };
    } catch (error) {
      throw new Error(`Error obteniendo guía de seguridad: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

// Definiciones de recursos para MCP
export const sshResourceDefinitions = [
  {
    uri: 'ssh://connections',
    name: 'Conexiones SSH Activas',
    description: 'Lista de todas las conexiones SSH actualmente activas',
    mimeType: 'application/json'
  },
  {
    uri: 'ssh://audit-logs',
    name: 'Logs de Auditoría SSH',
    description: 'Logs de auditoría de comandos SSH ejecutados',
    mimeType: 'application/json'
  },
  {
    uri: 'ssh://audit-stats',
    name: 'Estadísticas de Auditoría SSH',
    description: 'Estadísticas generales de uso y actividad SSH',
    mimeType: 'application/json'
  },
  {
    uri: 'ssh://security-guide',
    name: 'Guía de Seguridad SSH',
    description: 'Comandos permitidos y mejores prácticas de seguridad',
    mimeType: 'application/json'
  }
];