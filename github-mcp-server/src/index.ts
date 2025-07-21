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
  GitHubTools, 
  githubToolDefinitions,
  AuthSchema,
  RepositorySchema,
  ListRepositoriesSchema,
  ListIssuesSchema,
  CreateIssueSchema,
  CreateRepositorySchema,
  FileContentSchema,
  ListCommitsSchema
} from './tools/github-tools.js';
import { GitHubResources, githubResourceDefinitions } from './resources/github-resources.js';
import { GitHubPrompts, githubPromptDefinitions } from './prompts/github-prompts.js';
import { GitHubAuditLogger } from './utils/audit-logger.js';

// Informaci�n del servidor
const SERVER_NAME = 'github-mcp-server';
const SERVER_VERSION = '1.0.0';

class GitHubMCPServer {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Servidor MCP para gesti�n completa de GitHub con autenticaci�n segura'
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
        tools: githubToolDefinitions
      };
    });

    // Ejecutar herramientas
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'github_auth': {
            const validatedArgs = AuthSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.authenticate(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_list_repos': {
            const validatedArgs = ListRepositoriesSchema.parse(args || {});
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.listRepositories(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_get_repo': {
            const validatedArgs = RepositorySchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.getRepository(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_list_issues': {
            const validatedArgs = ListIssuesSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.listIssues(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_create_issue': {
            const validatedArgs = CreateIssueSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.createIssue(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_list_prs': {
            const validatedArgs = ListIssuesSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.listPullRequests(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_list_commits': {
            const validatedArgs = ListCommitsSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.listCommits(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_list_branches': {
            const validatedArgs = RepositorySchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.listBranches(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_get_file': {
            const validatedArgs = FileContentSchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.getFileContent(validatedArgs), null, 2)
                }
              ]
            };
          }

          case 'github_create_repo': {
            const validatedArgs = CreateRepositorySchema.parse(args);
            return {
              content: [
                {
                  type: 'text',
                  text: JSON.stringify(await GitHubTools.createRepository(validatedArgs), null, 2)
                }
              ]
            };
          }

          default:
            throw new Error(`Herramienta desconocida: ${name}`);
        }
      } catch (error: any) {
        throw new Error(`Error ejecutando herramienta ${name}: ${error.message}`);
      }
    });
  }

  private setupResourceHandlers() {
    // Listar recursos disponibles
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: githubResourceDefinitions
      };
    });

    // Leer recursos
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      const { uri } = request.params;

      try {
        switch (true) {
          case uri === 'github://audit-stats':
            return {
              contents: [await GitHubResources.getAuditStats()]
            };

          case uri.startsWith('github://audit-logs'):
            const url = new URL(uri);
            const limit = parseInt(url.searchParams.get('limit') || '50');
            return {
              contents: [await GitHubResources.getAuditLogs(limit)]
            };

          case uri === 'github://api-guide':
            return {
              contents: [await GitHubResources.getApiGuide()]
            };

          case uri === 'github://rate-limits':
            return {
              contents: [await GitHubResources.getRateLimitInfo()]
            };

          case uri === 'github://templates':
            return {
              contents: [await GitHubResources.getTemplates()]
            };

          default:
            throw new Error(`Recurso no encontrado: ${uri}`);
        }
      } catch (error: any) {
        throw new Error(`Error leyendo recurso ${uri}: ${error.message}`);
      }
    });
  }

  private setupPromptHandlers() {
    // Listar prompts disponibles
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return {
        prompts: githubPromptDefinitions
      };
    });

    // Obtener prompts
    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case 'github_setup_project': {
            const projectName = args?.projectName as string;
            const description = args?.description as string;
            const isPrivate = args?.isPrivate === 'true' || (args?.isPrivate as any) === true;
            
            if (!projectName) {
              throw new Error('projectName es requerido');
            }

            const result = await GitHubPrompts.generateProjectSetup(projectName, description, isPrivate);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Configurar nuevo proyecto GitHub:\n\n**Proyecto**: ${result.projectName}\n\n**Pasos**:\n${result.steps}\n\n**Tiempo estimado**: ${result.estimatedTime}\n\n**Checklist**:\n${result.checklist.map(item => `- [ ] ${item}`).join('\n')}`
                  }
                }
              ]
            };
          }

          case 'github_project_health_check': {
            const owner = args?.owner as string;
            const repo = args?.repo as string;
            
            if (!owner || !repo) {
              throw new Error('owner y repo son requeridos');
            }

            const result = await GitHubPrompts.generateHealthCheck(owner, repo);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Chequeo de salud del proyecto ${owner}/${repo}:\n\n${result.steps}\n\n**Tiempo estimado**: ${result.estimatedTime}\n\n**Categor�as analizadas**:\n${result.categories.map(cat => `- ${cat}`).join('\n')}`
                  }
                }
              ]
            };
          }

          case 'github_issue_triage': {
            const owner = args?.owner as string;
            const repo = args?.repo as string;
            
            if (!owner || !repo) {
              throw new Error('owner y repo son requeridos');
            }

            const result = await GitHubPrompts.generateIssueTriage(owner, repo);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Triage de issues para ${owner}/${repo}:\n\n${result.steps}\n\n**Tiempo estimado**: ${result.estimatedTime}\n\n**Resultados esperados**:\n${result.outcomes.map(outcome => `- ${outcome}`).join('\n')}`
                  }
                }
              ]
            };
          }

          case 'github_release_preparation': {
            const owner = args?.owner as string;
            const repo = args?.repo as string;
            const version = args?.version as string;
            
            if (!owner || !repo) {
              throw new Error('owner y repo son requeridos');
            }

            const result = await GitHubPrompts.generateReleasePreparation(owner, repo, version);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Preparaci�n de release ${result.version} para ${owner}/${repo}:\n\n${result.steps}\n\n**Tiempo estimado**: ${result.estimatedTime}\n\n**Entregables**:\n${result.deliverables.map(item => `- ${item}`).join('\n')}`
                  }
                }
              ]
            };
          }

          case 'github_code_review_summary': {
            const owner = args?.owner as string;
            const repo = args?.repo as string;
            
            if (!owner || !repo) {
              throw new Error('owner y repo son requeridos');
            }

            const result = await GitHubPrompts.generateCodeReviewSummary(owner, repo);
            return {
              description: result.description,
              messages: [
                {
                  role: 'user',
                  content: {
                    type: 'text',
                    text: `Resumen de code reviews para ${owner}/${repo}:\n\n${result.steps}\n\n**Tiempo estimado**: ${result.estimatedTime}\n\n**Foco del an�lisis**:\n${result.focus.map(item => `- ${item}`).join('\n')}`
                  }
                }
              ]
            };
          }

          default:
            throw new Error(`Prompt desconocido: ${name}`);
        }
      } catch (error: any) {
        throw new Error(`Error generando prompt ${name}: ${error.message}`);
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
      console.error('= Cerrando servidor GitHub MCP...');
      await GitHubAuditLogger.cleanup();
      await this.server.close();
      process.exit(0);
    });

    process.on('SIGTERM', async () => {
      console.error('= Cerrando servidor GitHub MCP...');
      await GitHubAuditLogger.cleanup();
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    // Configurar transporte stdio
    const transport = new StdioServerTransport();
    
    console.error(`=� Iniciando ${SERVER_NAME} v${SERVER_VERSION}`);
    console.error('=� Protocolo: Model Context Protocol (MCP)');
    console.error('= Caracter�sticas: GitHub API completa con automizaci�n');
    console.error('=� Herramientas: 10 comandos GitHub disponibles');
    console.error('=� Recursos: 5 recursos informativos disponibles');
    console.error('> Prompts: 5 asistentes de automatizaci�n disponibles');
    
    await this.server.connect(transport);
    console.error(' Servidor GitHub MCP iniciado correctamente');
  }
}

// Iniciar servidor
const server = new GitHubMCPServer();
server.start().catch((error) => {
  console.error('L Error iniciando servidor GitHub MCP:', error);
  process.exit(1);
});