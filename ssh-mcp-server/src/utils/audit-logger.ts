import fs from 'fs/promises';
import path from 'path';
import { AuditLogEntry } from '../types/ssh.js';

export class AuditLogger {
  private static logFile: string = process.env.AUDIT_LOG_FILE || 'ssh-audit.log';
  private static enabled: boolean = process.env.ENABLE_AUDIT_LOG === 'true';
  private static logBuffer: AuditLogEntry[] = [];
  private static maxBufferSize: number = 100;
  
  static async logCommand(entry: AuditLogEntry): Promise<void> {
    if (!this.enabled) return;
    
    // Agregar al buffer
    this.logBuffer.push(entry);
    
    // Escribir a archivo si el buffer está lleno
    if (this.logBuffer.length >= this.maxBufferSize) {
      await this.flushBuffer();
    }
    
    // Log a consola para desarrollo
    console.error(`[AUDIT] ${entry.timestamp} | ${entry.username}@${entry.host} | ${entry.command} | ${entry.success ? 'SUCCESS' : 'FAILED'}`);
  }
  
  private static async flushBuffer(): Promise<void> {
    if (this.logBuffer.length === 0) return;
    
    try {
      const logEntries = this.logBuffer.splice(0);
      const logData = logEntries.map(entry => JSON.stringify(entry)).join('\\n') + '\\n';
      
      await fs.appendFile(this.logFile, logData, 'utf8');
    } catch (error) {
      console.error('Error escribiendo audit log:', error);
    }
  }
  
  static async getAuditLogs(limit: number = 100): Promise<AuditLogEntry[]> {
    try {
      const data = await fs.readFile(this.logFile, 'utf8');
      const lines = data.trim().split('\\n').filter(line => line.length > 0);
      
      return lines
        .slice(-limit)
        .map(line => {
          try {
            return JSON.parse(line) as AuditLogEntry;
          } catch {
            return null;
          }
        })
        .filter((entry): entry is AuditLogEntry => entry !== null);
    } catch (error) {
      return [];
    }
  }
  
  static async getAuditStats(): Promise<{
    totalCommands: number;
    successfulCommands: number;
    failedCommands: number;
    uniqueHosts: number;
    uniqueUsers: number;
    topCommands: Array<{ command: string; count: number }>;
    recentActivity: AuditLogEntry[];
  }> {
    const logs = await this.getAuditLogs(1000);
    
    const totalCommands = logs.length;
    const successfulCommands = logs.filter(log => log.success).length;
    const failedCommands = totalCommands - successfulCommands;
    
    const uniqueHosts = new Set(logs.map(log => log.host)).size;
    const uniqueUsers = new Set(logs.map(log => log.username)).size;
    
    // Comandos más usados
    const commandCounts = new Map<string, number>();
    logs.forEach(log => {
      const baseCommand = log.command.split(' ')[0];
      commandCounts.set(baseCommand, (commandCounts.get(baseCommand) || 0) + 1);
    });
    
    const topCommands = Array.from(commandCounts.entries())
      .map(([command, count]) => ({ command, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    const recentActivity = logs.slice(-20);
    
    return {
      totalCommands,
      successfulCommands,
      failedCommands,
      uniqueHosts,
      uniqueUsers,
      topCommands,
      recentActivity
    };
  }
  
  static async cleanup(): Promise<void> {
    await this.flushBuffer();
  }
}