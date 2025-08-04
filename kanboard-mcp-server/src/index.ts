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
import { config } from 'dotenv';

import { KanboardClient } from './utils/kanboard-client.js';
import { projectTools, handleProjectTool } from './tools/project-tools.js';
import { taskTools, handleTaskTool } from './tools/task-tools.js';
import { boardTools, handleBoardTool } from './tools/board-tools.js';
import { kanboardResources, handleKanboardResource } from './resources/kanboard-resources.js';
import { kanboardPrompts, handleKanboardPrompt } from './prompts/kanboard-prompts.js';

config();

const SERVER_NAME = 'kanboard-mcp-server';
const SERVER_VERSION = '1.0.0';

class KanboardMCPServer {
  private server: Server;
  private client: KanboardClient;

  constructor() {
    const kanboardUrl = process.env.KANBOARD_URL || 'http://localhost';
    const apiKey = process.env.KANBOARD_API_KEY;
    const username = process.env.KANBOARD_USERNAME;

    this.client = new KanboardClient({
      url: kanboardUrl,
      apiKey: apiKey,
      username: username
    });

    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Servidor MCP para gestión de Kanboard - administración de proyectos, tareas y tableros'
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
    const allTools = [...projectTools, ...taskTools, ...boardTools];

    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: allTools
      };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        // Project tools
        if (name.startsWith('kanboard_') && (
          name.includes('project') || 
          name === 'kanboard_get_all_projects'
        )) {
          return await handleProjectTool(name, args, this.client);
        }

        // Task tools
        if (name.startsWith('kanboard_') && (
          name.includes('task') || 
          name.includes('search')
        )) {
          return await handleTaskTool(name, args, this.client);
        }

        // Board tools (columns, swimlanes, board)
        if (name.startsWith('kanboard_') && (
          name.includes('board') || 
          name.includes('column') || 
          name.includes('swimlane')
        )) {
          return await handleBoardTool(name, args, this.client);
        }

        throw new Error(`Herramienta desconocida: ${name}`);
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Error ejecutando herramienta ${name}: ${error instanceof Error ? error.message : String(error)}`
            }
          ],
          isError: true
        };
      }
    });
  }

  private setupResourceHandlers() {
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: kanboardResources
      };
    });

    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      try {
        return await handleKanboardResource(uri, this.client);
      } catch (error) {
        return {
          contents: [
            {
              uri,
              mimeType: 'text/plain',
              text: `Error leyendo recurso ${uri}: ${error instanceof Error ? error.message : String(error)}`
            }
          ]
        };
      }
    });
  }

  private setupPromptHandlers() {
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return {
        prompts: kanboardPrompts
      };
    });

    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        return await handleKanboardPrompt(name, args || {}, this.client);
      } catch (error) {
        return {
          description: `Error generando prompt: ${error instanceof Error ? error.message : String(error)}`,
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text',
                text: `Error: ${error instanceof Error ? error.message : String(error)}`
              }
            }
          ]
        };
      }
    });
  }

  private setupErrorHandlers() {
    this.server.onerror = (error) => {
      console.error('[MCP Server Error]', error);
    };

    process.on('SIGINT', async () => {
      console.error('🔄 Cerrando servidor Kanboard MCP...');
      await this.server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.error('🔄 Cerrando servidor Kanboard MCP...');
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    
    console.error(`🚀 Iniciando ${SERVER_NAME} v${SERVER_VERSION}`);
    console.error('📡 Protocolo: Model Context Protocol (MCP)');
    console.error('🎯 Características: Gestión completa de Kanboard');
    console.error('🛠️ Herramientas: Proyectos, tareas, tableros y más');
    console.error('📊 Recursos: Acceso a datos de proyectos y tableros');
    console.error('🤖 Prompts: Análisis y reportes de productividad');
    
    await this.server.connect(transport);
    console.error('✅ Servidor Kanboard MCP iniciado correctamente');
  }
}

const server = new KanboardMCPServer();
server.start().catch((error) => {
  console.error('❌ Error iniciando servidor Kanboard MCP:', error);
  process.exit(1);
});