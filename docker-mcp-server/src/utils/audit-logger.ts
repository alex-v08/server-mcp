import { appendFileSync } from 'fs';
import { join } from 'path';

export interface AuditLog {
  timestamp: string;
  action: string;
  tool?: string;
  args?: any;
  result?: any;
  error?: any;
  duration?: number;
}

export class AuditLogger {
  private logFile: string;

  constructor(logFile: string = 'docker-mcp-audit.log') {
    this.logFile = join(process.cwd(), logFile);
  }

  private log(entry: AuditLog) {
    const logLine = JSON.stringify(entry) + '\n';
    
    try {
      appendFileSync(this.logFile, logLine);
    } catch (error) {
      console.error('Error escribiendo audit log:', error);
    }
  }

  logToolCall(tool: string, args: any) {
    this.log({
      timestamp: new Date().toISOString(),
      action: 'TOOL_CALL',
      tool,
      args: this.sanitizeArgs(args)
    });
  }

  logToolSuccess(tool: string, result: any, duration?: number) {
    this.log({
      timestamp: new Date().toISOString(),
      action: 'TOOL_SUCCESS',
      tool,
      result: this.sanitizeResult(result),
      duration
    });
  }

  logToolError(tool: string, error: any) {
    this.log({
      timestamp: new Date().toISOString(),
      action: 'TOOL_ERROR',
      tool,
      error: error.message || error
    });
  }

  logError(error: any) {
    this.log({
      timestamp: new Date().toISOString(),
      action: 'SERVER_ERROR',
      error: error.message || error
    });
  }

  private sanitizeArgs(args: any): any {
    if (!args) return args;
    
    const sanitized = { ...args };
    
    // Ocultar información sensible
    const sensitiveFields = ['password', 'token', 'secret', 'key', 'auth'];
    
    for (const field of sensitiveFields) {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    }

    // Sanitizar variables de entorno
    if (sanitized.env && Array.isArray(sanitized.env)) {
      sanitized.env = sanitized.env.map((envVar: string) => {
        const [key, value] = envVar.split('=');
        if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
          return `${key}=***REDACTED***`;
        }
        return envVar;
      });
    }

    return sanitized;
  }

  private sanitizeResult(result: any): any {
    if (!result) return result;
    
    // Limitar tamaño de logs grandes
    if (result.content && Array.isArray(result.content)) {
      return {
        ...result,
        content: result.content.map((item: any) => {
          if (item.text && item.text.length > 1000) {
            return {
              ...item,
              text: item.text.substring(0, 1000) + '... [TRUNCATED]'
            };
          }
          return item;
        })
      };
    }

    return result;
  }
}

export function setupAuditLogger(): AuditLogger {
  return new AuditLogger();
}