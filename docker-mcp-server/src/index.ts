#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { dockerToolDefinitions, handleDockerTool } from './tools/docker-tools.js';
import { dockerResourceDefinitions, handleDockerResource } from './resources/docker-resources.js';
import { dockerPromptDefinitions, handleDockerPrompt } from './prompts/docker-prompts.js';
import { setupAuditLogger } from './utils/audit-logger.js';

const SERVER_NAME = 'docker-mcp-server';
const SERVER_VERSION = '1.0.0';

class DockerMCPServer {
  private server: Server;
  private auditLogger: any;

  constructor() {
    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Servidor MCP para gestión de contenedores Docker'
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {}
        }
      }
    );

    this.auditLogger = setupAuditLogger();
    this.setupHandlers();
  }

  private setupHandlers() {
    // Herramientas
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return { tools: dockerToolDefinitions };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      
      this.auditLogger.logToolCall(name, args);
      
      try {
        const result = await handleDockerTool(name, args);
        this.auditLogger.logToolSuccess(name, result);
        return result;
      } catch (error) {
        this.auditLogger.logToolError(name, error);
        throw error;
      }
    });

    // Recursos
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return { resources: dockerResourceDefinitions };
    });

    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;
      return await handleDockerResource(uri);
    });

    // Prompts
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return { prompts: dockerPromptDefinitions };
    });

    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;
      return await handleDockerPrompt(name, args);
    });

    // Manejo de errores
    this.server.onerror = (error) => {
      console.error('[Docker MCP Error]', error);
      this.auditLogger.logError(error);
    };

    // Señales de sistema
    process.on('SIGINT', async () => {
      console.error('🔄 Cerrando Docker MCP Server...');
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    
    console.error(`🐳 Iniciando ${SERVER_NAME} v${SERVER_VERSION}`);
    console.error('📡 Protocolo: Model Context Protocol (MCP)');
    console.error('🔧 Capacidades: Gestión de contenedores, monitoreo y logs');
    
    await this.server.connect(transport);
    console.error('✅ Docker MCP Server iniciado correctamente');
  }
}

// Iniciar servidor
const server = new DockerMCPServer();
server.start().catch((error) => {
  console.error('❌ Error iniciando Docker MCP Server:', error);
  process.exit(1);
});