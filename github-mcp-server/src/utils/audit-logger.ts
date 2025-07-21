import fs from 'fs/promises';
import path from 'path';
import { AuditLogEntry } from '../types/github.js';

export class GitHubAuditLogger {
  private static logFile: string = process.env.AUDIT_LOG_FILE || 'github-audit.log';
  private static enabled: boolean = process.env.ENABLE_AUDIT_LOG === 'true';
  private static logBuffer: AuditLogEntry[] = [];
  private static maxBufferSize: number = 100;
  
  static async logAction(entry: AuditLogEntry): Promise<void> {
    if (!this.enabled) return;
    
    // Agregar al buffer
    this.logBuffer.push(entry);
    
    // Escribir a archivo si el buffer está lleno
    if (this.logBuffer.length >= this.maxBufferSize) {
      await this.flushBuffer();
    }
    
    // Log a consola para desarrollo
    console.error(`[GITHUB AUDIT] ${entry.timestamp} | ${entry.user} | ${entry.action} | ${entry.resource} | ${entry.success ? 'SUCCESS' : 'FAILED'}`);
  }
  
  private static async flushBuffer(): Promise<void> {
    if (this.logBuffer.length === 0) return;
    
    try {
      const logEntries = this.logBuffer.splice(0);
      const logData = logEntries.map(entry => JSON.stringify(entry)).join('\n') + '\n';
      
      await fs.appendFile(this.logFile, logData, 'utf8');
    } catch (error) {
      console.error('Error escribiendo GitHub audit log:', error);
    }
  }
  
  static async getAuditLogs(limit: number = 100): Promise<AuditLogEntry[]> {
    try {
      const data = await fs.readFile(this.logFile, 'utf8');
      const lines = data.trim().split('\n').filter(line => line.length > 0);
      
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
    totalRequests: number;
    successfulRequests: number;
    failedRequests: number;
    topActions: Array<{ action: string; count: number }>;
    topResources: Array<{ resource: string; count: number }>;
    recentActivity: AuditLogEntry[];
    avgResponseTime: number;
  }> {
    const logs = await this.getAuditLogs(1000);
    
    const totalRequests = logs.length;
    const successfulRequests = logs.filter(log => log.success).length;
    const failedRequests = totalRequests - successfulRequests;
    
    // Calcular tiempo promedio de respuesta
    const avgResponseTime = logs.length > 0 
      ? logs.reduce((sum, log) => sum + log.executionTime, 0) / logs.length
      : 0;
    
    // Acciones más usadas
    const actionCounts = new Map<string, number>();
    logs.forEach(log => {
      actionCounts.set(log.action, (actionCounts.get(log.action) || 0) + 1);
    });
    
    const topActions = Array.from(actionCounts.entries())
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    // Recursos más accedidos
    const resourceCounts = new Map<string, number>();
    logs.forEach(log => {
      resourceCounts.set(log.resource, (resourceCounts.get(log.resource) || 0) + 1);
    });
    
    const topResources = Array.from(resourceCounts.entries())
      .map(([resource, count]) => ({ resource, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
    
    const recentActivity = logs.slice(-20);
    
    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      topActions,
      topResources,
      recentActivity,
      avgResponseTime
    };
  }
  
  static async cleanup(): Promise<void> {
    await this.flushBuffer();
  }
}