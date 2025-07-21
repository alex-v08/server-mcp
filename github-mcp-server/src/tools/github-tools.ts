import { z } from 'zod';
import { GitHubClient } from '../utils/github-client.js';
import { GitHubAuditLogger } from '../utils/audit-logger.js';

// Schemas de validación
export const AuthSchema = z.object({
  token: z.string().min(1, 'Token es requerido'),
});

export const RepositorySchema = z.object({
  owner: z.string().min(1, 'Owner es requerido'),
  repo: z.string().min(1, 'Repo es requerido'),
});

export const ListRepositoriesSchema = z.object({
  owner: z.string().optional(),
  type: z.enum(['all', 'owner', 'member']).default('owner'),
});

export const ListIssuesSchema = z.object({
  owner: z.string().min(1, 'Owner es requerido'),
  repo: z.string().min(1, 'Repo es requerido'),
  state: z.enum(['open', 'closed', 'all']).default('open'),
});

export const CreateIssueSchema = z.object({
  owner: z.string().min(1, 'Owner es requerido'),
  repo: z.string().min(1, 'Repo es requerido'),
  title: z.string().min(1, 'Título es requerido'),
  body: z.string().optional(),
  labels: z.array(z.string()).optional(),
  assignees: z.array(z.string()).optional(),
});

export const CreateRepositorySchema = z.object({
  name: z.string().min(1, 'Nombre es requerido'),
  description: z.string().optional(),
  private: z.boolean().default(false),
});

export const FileContentSchema = z.object({
  owner: z.string().min(1, 'Owner es requerido'),
  repo: z.string().min(1, 'Repo es requerido'),
  path: z.string().min(1, 'Path es requerido'),
  ref: z.string().optional(),
});

export const ListCommitsSchema = z.object({
  owner: z.string().min(1, 'Owner es requerido'),
  repo: z.string().min(1, 'Repo es requerido'),
  branch: z.string().optional(),
});

// Cliente GitHub global
let githubClient: GitHubClient | null = null;

// Implementación de herramientas GitHub
export class GitHubTools {
  
  // Autenticar con GitHub
  static async authenticate(params: z.infer<typeof AuthSchema>) {
    const startTime = Date.now();
    
    try {
      // Crear cliente GitHub
      githubClient = new GitHubClient({
        token: params.token,
        defaultOwner: process.env.GITHUB_DEFAULT_OWNER,
        defaultRepo: process.env.GITHUB_DEFAULT_REPO,
        apiBaseUrl: process.env.GITHUB_API_BASE_URL,
        apiVersion: process.env.GITHUB_API_VERSION,
      });
      
      // Validar autenticación
      const authResult = await githubClient.validateAuth();
      
      if (!authResult.valid) {
        throw new Error('Token de GitHub inválido');
      }
      
      // Obtener información del usuario
      const userInfo = await githubClient.getAuthenticatedUser();
      
      const result = {
        success: true,
        message: `Autenticado exitosamente como ${authResult.user}`,
        user: userInfo.user,
        authenticated: true,
      };
      
      // Log de auditoría
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'authenticate',
        resource: 'github-api',
        user: authResult.user || 'unknown',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'authenticate',
        resource: 'github-api',
        user: 'unknown',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw new Error(`Error de autenticación: ${(error as any).message}`);
    }
  }
  
  // Listar repositorios
  static async listRepositories(params: z.infer<typeof ListRepositoriesSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.listRepositories(params.owner, params.type);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_repositories',
        resource: params.owner ? `user/${params.owner}` : 'authenticated-user',
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_repositories',
        resource: params.owner ? `user/${params.owner}` : 'authenticated-user',
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Obtener información de repositorio
  static async getRepository(params: z.infer<typeof RepositorySchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.getRepository(params.owner, params.repo);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'get_repository',
        resource: `${params.owner}/${params.repo}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'get_repository',
        resource: `${params.owner}/${params.repo}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Listar issues
  static async listIssues(params: z.infer<typeof ListIssuesSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.listIssues(params.owner, params.repo, params.state);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_issues',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `state:${params.state}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_issues',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `state:${params.state}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Crear issue
  static async createIssue(params: z.infer<typeof CreateIssueSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.createIssue(
        params.owner,
        params.repo,
        params.title,
        params.body,
        params.labels,
        params.assignees
      );
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'create_issue',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `issue:${result.issue.number}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'create_issue',
        resource: `${params.owner}/${params.repo}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Listar Pull Requests
  static async listPullRequests(params: z.infer<typeof ListIssuesSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.listPullRequests(params.owner, params.repo, params.state);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_pull_requests',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `state:${params.state}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_pull_requests',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `state:${params.state}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Listar commits
  static async listCommits(params: z.infer<typeof ListCommitsSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.listCommits(params.owner, params.repo, params.branch);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_commits',
        resource: `${params.owner}/${params.repo}`,
        resourceId: params.branch ? `branch:${params.branch}` : 'default-branch',
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_commits',
        resource: `${params.owner}/${params.repo}`,
        resourceId: params.branch ? `branch:${params.branch}` : 'default-branch',
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Listar branches
  static async listBranches(params: z.infer<typeof RepositorySchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.listBranches(params.owner, params.repo);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_branches',
        resource: `${params.owner}/${params.repo}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'list_branches',
        resource: `${params.owner}/${params.repo}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Obtener contenido de archivo
  static async getFileContent(params: z.infer<typeof FileContentSchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.getFileContent(params.owner, params.repo, params.path, params.ref);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'get_file_content',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `path:${params.path}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'get_file_content',
        resource: `${params.owner}/${params.repo}`,
        resourceId: `path:${params.path}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
  
  // Crear repositorio
  static async createRepository(params: z.infer<typeof CreateRepositorySchema>) {
    const startTime = Date.now();
    
    if (!githubClient) {
      throw new Error('No autenticado. Usar github_auth primero.');
    }
    
    try {
      const result = await githubClient.createRepository(params.name, params.description, params.private);
      
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'create_repository',
        resource: `repository`,
        resourceId: `name:${params.name}`,
        user: 'authenticated-user',
        success: true,
        executionTime: Date.now() - startTime
      });
      
      return result;
    } catch (error) {
      await GitHubAuditLogger.logAction({
        timestamp: new Date().toISOString(),
        action: 'create_repository',
        resource: `repository`,
        resourceId: `name:${params.name}`,
        user: 'authenticated-user',
        success: false,
        error: (error as any).message,
        executionTime: Date.now() - startTime
      });
      
      throw error;
    }
  }
}

// Definiciones de herramientas para MCP
export const githubToolDefinitions = [
  {
    name: 'github_auth',
    description: 'Autenticar con GitHub usando token personal',
    inputSchema: {
      type: 'object',
      properties: {
        token: {
          type: 'string',
          description: 'Token personal de GitHub (ghp_...)',
        },
      },
      required: ['token'],
    },
  },
  {
    name: 'github_list_repos',
    description: 'Listar repositorios de usuario o organización',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización (opcional, usa usuario autenticado por defecto)',
        },
        type: {
          type: 'string',
          enum: ['all', 'owner', 'member'],
          description: 'Tipo de repositorios a listar',
          default: 'owner',
        },
      },
    },
  },
  {
    name: 'github_get_repo',
    description: 'Obtener información detallada de un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'github_list_issues',
    description: 'Listar issues de un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        state: {
          type: 'string',
          enum: ['open', 'closed', 'all'],
          description: 'Estado de los issues',
          default: 'open',
        },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'github_create_issue',
    description: 'Crear un nuevo issue en un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        title: {
          type: 'string',
          description: 'Título del issue',
        },
        body: {
          type: 'string',
          description: 'Descripción del issue',
        },
        labels: {
          type: 'array',
          items: { type: 'string' },
          description: 'Etiquetas del issue',
        },
        assignees: {
          type: 'array',
          items: { type: 'string' },
          description: 'Usuarios asignados al issue',
        },
      },
      required: ['owner', 'repo', 'title'],
    },
  },
  {
    name: 'github_list_prs',
    description: 'Listar Pull Requests de un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        state: {
          type: 'string',
          enum: ['open', 'closed', 'all'],
          description: 'Estado de los PRs',
          default: 'open',
        },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'github_list_commits',
    description: 'Listar commits de un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        branch: {
          type: 'string',
          description: 'Branch específico (opcional)',
        },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'github_list_branches',
    description: 'Listar branches de un repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
      },
      required: ['owner', 'repo'],
    },
  },
  {
    name: 'github_get_file',
    description: 'Obtener contenido de archivo o directorio',
    inputSchema: {
      type: 'object',
      properties: {
        owner: {
          type: 'string',
          description: 'Usuario o organización propietaria',
        },
        repo: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        path: {
          type: 'string',
          description: 'Ruta del archivo o directorio',
        },
        ref: {
          type: 'string',
          description: 'Branch, tag o commit SHA (opcional)',
        },
      },
      required: ['owner', 'repo', 'path'],
    },
  },
  {
    name: 'github_create_repo',
    description: 'Crear un nuevo repositorio',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Nombre del repositorio',
        },
        description: {
          type: 'string',
          description: 'Descripción del repositorio',
        },
        private: {
          type: 'boolean',
          description: 'Repositorio privado',
          default: false,
        },
      },
      required: ['name'],
    },
  },
];