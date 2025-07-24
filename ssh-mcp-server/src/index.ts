#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// Importar herramientas, recursos y prompts
import { 
  SSHTools, 
  sshToolDefinitions,
  ConnectSSHSchema,
  ExecuteCommandSchema,
  TransferFileSchema,
  ListFilesSchema,
  SystemInfoSchema
} from './tools/ssh-tools.js';
import { SSHResources, sshResourceDefinitions } from './resources/ssh-resources.js';
import { SSHPrompts, sshPromptDefinitions } from './prompts/ssh-prompts.js';
import { AuditLogger } from './utils/audit-logger.js';

// Información del servidor
const SERVER_NAME = 'ssh-mcp-server';
const SERVER_VERSION = '1.0.0';

class SSHMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Servidor MCP para administración SSH remota con autenticación segura'
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {}
        }
      }
    );

    this.setupToolHandlers();
    this.setupResourceHandlers();
    this.setupPromptHandlers();
    this.setupErrorHandlers();
  }

  private setupToolHandlers() {
    // Listar herramientas disponibles
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: sshToolDefinitions
      };
    });

    // Ejecutar herramientas
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'ssh_connect': {
            const validatedArgs = ConnectSSHSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.connectSSH(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'ssh_execute': {
            const validatedArgs = ExecuteCommandSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.executeCommand(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'ssh_list_files': {
            const validatedArgs = ListFilesSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.listFiles(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'ssh_system_info': {
            const validatedArgs = SystemInfoSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.getSystemInfo(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'ssh_transfer_file': {
            const validatedArgs = TransferFileSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.transferFile(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'ssh_disconnect': {
            if (!args || typeof args !== 'object' || !('connectionId' in args)) {
              throw new Error('connectionId es requerido');
            }
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.disconnectSSH({ connectionId: args.connectionId as string }), null, 2)
                }
              ]
            };
          }

          case 'ssh_list_connections': {
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await SSHTools.listConnections(), null, 2)
                }
              ]
            };
          }

          default:
            throw new Error(`Herramienta desconocida: ${name}`);
        }
      } catch (error) {
        throw new Error(`Error ejecutando herramienta ${name}: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
  }

  private setupResourceHandlers() {
    // Listar recursos disponibles
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: sshResourceDefinitions
      };
    });

    // Leer recursos
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      try {
        switch (true) {
          case uri === 'ssh://connections':
            return {
              contents: [await SSHResources.getConnections()]
            };

          case uri.startsWith('ssh://audit-logs'):
            const url = new URL(uri);
            const limit = parseInt(url.searchParams.get('limit') || '50');
            return {
              contents: [await SSHResources.getAuditLogs(limit)]
            };

          case uri === 'ssh://audit-stats':
            return {
              contents: [await SSHResources.getAuditStats()]
            };

          case uri === 'ssh://security-guide':
            return {
              contents: [await SSHResources.getSecurityGuide()]
            };

          case uri.startsWith('ssh://connection/'):
            const connectionId = uri.replace('ssh://connection/', '');
            return {
              contents: [await SSHResources.getConnectionInfo(connectionId)]
            };

          default:
            throw new Error(`Recurso no encontrado: ${uri}`);
        }
      } catch (error) {
        throw new Error(`Error leyendo recurso ${uri}: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
  }

  private setupPromptHandlers() {
    // Listar prompts disponibles
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return {
        prompts: sshPromptDefinitions
      };
    });

    // Obtener prompts
    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        const connectionId = args?.connectionId as string;
        if (!connectionId) {
          throw new Error('connectionId es requerido para todos los prompts SSH');
        }

        switch (name) {
          case 'ssh_server_health_check': {
            const includeProcesses = Boolean(args?.includeProcesses) || false;
            const result = await SSHPrompts.generateHealthCheck(connectionId, includeProcesses);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Ejecutar chequeo de salud en el servidor SSH con conexión ${connectionId}:\n\n${result.commands}\n\nTiempo estimado: ${result.estimatedTime}\nNivel de seguridad: ${result.safetyLevel}`
                  }
                }
              ]
            };
          }

          case 'ssh_security_audit': {
            const result = await SSHPrompts.generateSecurityAudit(connectionId);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Ejecutar auditoría de seguridad en el servidor SSH con conexión ${connectionId}:\n\n${result.commands}\n\nTiempo estimado: ${result.estimatedTime}\nNivel de seguridad: ${result.safetyLevel}`
                  }
                }
              ]
            };
          }

          case 'ssh_log_analysis': {
            const logType = args?.logType as string || 'system';
            const result = await SSHPrompts.generateLogAnalysis(connectionId, logType);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Analizar logs de tipo ${logType} en el servidor SSH con conexión ${connectionId}:\n\n${result.commands}\n\nTiempo estimado: ${result.estimatedTime}\nNivel de seguridad: ${result.safetyLevel}`
                  }
                }
              ]
            };
          }

          case 'ssh_disk_cleanup': {
            const result = await SSHPrompts.generateDiskCleanup(connectionId);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Analizar uso de disco para limpieza en el servidor SSH con conexión ${connectionId}:\n\n${result.commands}\n\nTiempo estimado: ${result.estimatedTime}\nNivel de seguridad: ${result.safetyLevel}`
                  }
                }
              ]
            };
          }

          case 'ssh_backup_verification': {
            const result = await SSHPrompts.generateBackupVerification(connectionId);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Verificar configuración de backups en el servidor SSH con conexión ${connectionId}:\n\n${result.commands}\n\nTiempo estimado: ${result.estimatedTime}\nNivel de seguridad: ${result.safetyLevel}`
                  }
                }
              ]
            };
          }

          default:
            throw new Error(`Prompt desconocido: ${name}`);
        }
      } catch (error) {
        throw new Error(`Error generando prompt ${name}: ${error instanceof Error ? error.message : String(error)}`);
      }
    });
  }

  private setupErrorHandlers() {
    // Manejar errores del servidor
    this.server.onerror = (error) => {
      console.error('[MCP Server Error]', error);
    };

    // Manejar cierre del servidor
    process.on('SIGINT', async () => {
      console.error('🔄 Cerrando servidor SSH MCP...');
      await AuditLogger.cleanup();
      await this.server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.error('🔄 Cerrando servidor SSH MCP...');
      await AuditLogger.cleanup();
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    // Configurar transporte stdio
    const transport = new StdioServerTransport();
    
    console.error(`🚀 Iniciando ${SERVER_NAME} v${SERVER_VERSION}`);
    console.error('📡 Protocolo: Model Context Protocol (MCP)');
    console.error('🔐 Características: SSH remoto seguro con auditoría');
    console.error('🛠️ Herramientas: 7 comandos SSH disponibles');
    console.error('📊 Recursos: 4 recursos de información disponibles');
    console.error('🤖 Prompts: 5 asistentes de administración disponibles');
    
    await this.server.connect(transport);
    console.error('✅ Servidor SSH MCP iniciado correctamente');
  }
}

// Iniciar servidor
const server = new SSHMCPServer();
server.start().catch((error) => {
  console.error('❌ Error iniciando servidor SSH MCP:', error);
  process.exit(1);
});