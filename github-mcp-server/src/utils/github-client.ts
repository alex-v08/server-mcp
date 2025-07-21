import { Octokit } from '@octokit/rest';
import { createTokenAuth } from '@octokit/auth-token';
import { GitHubConfig } from '../types/github.js';

export class GitHubClient {
  private octokit: Octokit;
  private config: GitHubConfig;

  constructor(config: GitHubConfig) {
    this.config = config;
    
    // Crear autenticación
    const auth = createTokenAuth(config.token);
    
    // Inicializar cliente Octokit
    this.octokit = new Octokit({
      auth: config.token,
      baseUrl: config.apiBaseUrl || 'https://api.github.com',
      headers: {
        'X-GitHub-Api-Version': config.apiVersion || '2022-11-28'
      }
    });
  }

  // Validar configuración y token
  async validateAuth(): Promise<{ valid: boolean; user?: string; scopes?: string[] }> {
    try {
      const { data: user } = await this.octokit.rest.users.getAuthenticated();
      
      return {
        valid: true,
        user: user.login,
        scopes: [] // TODO: Extraer scopes del header
      };
    } catch (error) {
      return {
        valid: false
      };
    }
  }

  // Obtener información del usuario autenticado
  async getAuthenticatedUser() {
    try {
      const { data } = await this.octokit.rest.users.getAuthenticated();
      return {
        success: true,
        user: {
          login: data.login,
          id: data.id,
          name: data.name,
          email: data.email,
          bio: data.bio,
          company: data.company,
          location: data.location,
          publicRepos: data.public_repos,
          followers: data.followers,
          following: data.following,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        }
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo usuario: ${error.message}`);
    }
  }

  // Listar repositorios
  async listRepositories(owner?: string, type: 'all' | 'owner' | 'member' = 'owner') {
    try {
      let repositories;
      
      if (owner) {
        // Repositorios de un usuario específico
        const { data } = await this.octokit.rest.repos.listForUser({
          username: owner,
          type: type as any,
          sort: 'updated',
          per_page: 50
        });
        repositories = data;
      } else {
        // Repositorios del usuario autenticado
        const { data } = await this.octokit.rest.repos.listForAuthenticatedUser({
          type: type as any,
          sort: 'updated',
          per_page: 50
        });
        repositories = data;
      }

      return {
        success: true,
        repositories: repositories.map(repo => ({
          id: repo.id,
          name: repo.name,
          fullName: repo.full_name,
          description: repo.description,
          private: repo.private,
          owner: {
            login: repo.owner.login,
            type: repo.owner.type
          },
          htmlUrl: repo.html_url,
          cloneUrl: repo.clone_url,
          defaultBranch: repo.default_branch,
          language: repo.language,
          stargazersCount: repo.stargazers_count,
          forksCount: repo.forks_count,
          openIssuesCount: repo.open_issues_count,
          createdAt: repo.created_at,
          updatedAt: repo.updated_at
        })),
        count: repositories.length
      };
    } catch (error: any) {
      throw new Error(`Error listando repositorios: ${error.message}`);
    }
  }

  // Obtener información de un repositorio específico
  async getRepository(owner: string, repo: string) {
    try {
      const { data } = await this.octokit.rest.repos.get({
        owner,
        repo
      });

      return {
        success: true,
        repository: {
          id: data.id,
          name: data.name,
          fullName: data.full_name,
          description: data.description,
          private: data.private,
          owner: {
            login: data.owner.login,
            type: data.owner.type
          },
          htmlUrl: data.html_url,
          cloneUrl: data.clone_url,
          defaultBranch: data.default_branch,
          language: data.language,
          stargazersCount: data.stargazers_count,
          forksCount: data.forks_count,
          openIssuesCount: data.open_issues_count,
          createdAt: data.created_at,
          updatedAt: data.updated_at
        }
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo repositorio: ${error.message}`);
    }
  }

  // Listar issues
  async listIssues(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open') {
    try {
      const { data } = await this.octokit.rest.issues.listForRepo({
        owner,
        repo,
        state,
        sort: 'updated',
        per_page: 50
      });

      return {
        success: true,
        issues: data.map(issue => ({
          id: issue.id,
          number: issue.number,
          title: issue.title,
          body: issue.body,
          state: issue.state,
          user: {
            login: issue.user?.login || 'unknown'
          },
          assignees: issue.assignees?.map(assignee => ({
            login: assignee.login
          })) || [],
          labels: issue.labels.map(label => ({
            name: typeof label === 'string' ? label : label.name,
            color: typeof label === 'string' ? '' : label.color
          })),
          createdAt: issue.created_at,
          updatedAt: issue.updated_at,
          htmlUrl: issue.html_url
        })),
        count: data.length
      };
    } catch (error: any) {
      throw new Error(`Error listando issues: ${error.message}`);
    }
  }

  // Listar Pull Requests
  async listPullRequests(owner: string, repo: string, state: 'open' | 'closed' | 'all' = 'open') {
    try {
      const { data } = await this.octokit.rest.pulls.list({
        owner,
        repo,
        state,
        sort: 'updated',
        per_page: 50
      });

      return {
        success: true,
        pullRequests: data.map(pr => ({
          id: pr.id,
          number: pr.number,
          title: pr.title,
          body: pr.body,
          state: pr.state,
          user: {
            login: pr.user?.login || 'unknown'
          },
          head: {
            ref: pr.head.ref,
            sha: pr.head.sha
          },
          base: {
            ref: pr.base.ref,
            sha: pr.base.sha
          },
          mergeable: (pr as any).mergeable || false,
          createdAt: pr.created_at,
          updatedAt: pr.updated_at,
          htmlUrl: pr.html_url
        })),
        count: data.length
      };
    } catch (error: any) {
      throw new Error(`Error listando pull requests: ${error.message}`);
    }
  }

  // Listar commits
  async listCommits(owner: string, repo: string, branch?: string) {
    try {
      const { data } = await this.octokit.rest.repos.listCommits({
        owner,
        repo,
        sha: branch,
        per_page: 30
      });

      return {
        success: true,
        commits: data.map(commit => ({
          sha: commit.sha,
          commit: {
            author: {
              name: commit.commit.author?.name || 'unknown',
              email: commit.commit.author?.email || 'unknown',
              date: commit.commit.author?.date || ''
            },
            message: commit.commit.message
          },
          author: {
            login: commit.author?.login || 'unknown'
          },
          htmlUrl: commit.html_url
        })),
        count: data.length
      };
    } catch (error: any) {
      throw new Error(`Error listando commits: ${error.message}`);
    }
  }

  // Listar branches
  async listBranches(owner: string, repo: string) {
    try {
      const { data } = await this.octokit.rest.repos.listBranches({
        owner,
        repo
      });

      return {
        success: true,
        branches: data.map(branch => ({
          name: branch.name,
          commit: {
            sha: branch.commit.sha,
            url: branch.commit.url
          },
          protected: branch.protected
        })),
        count: data.length
      };
    } catch (error: any) {
      throw new Error(`Error listando branches: ${error.message}`);
    }
  }

  // Obtener contenido de archivo
  async getFileContent(owner: string, repo: string, path: string, ref?: string) {
    try {
      const { data } = await this.octokit.rest.repos.getContent({
        owner,
        repo,
        path,
        ref
      });

      if (Array.isArray(data)) {
        // Es un directorio
        return {
          success: true,
          type: 'directory',
          contents: data.map(item => ({
            name: item.name,
            path: item.path,
            sha: item.sha,
            size: item.size,
            url: item.url,
            htmlUrl: item.html_url,
            downloadUrl: item.download_url,
            type: item.type
          }))
        };
      } else {
        // Es un archivo
        const content = (data as any).encoding === 'base64' 
          ? Buffer.from((data as any).content, 'base64').toString('utf-8')
          : (data as any).content;

        return {
          success: true,
          type: 'file',
          file: {
            name: data.name,
            path: data.path,
            sha: data.sha,
            size: data.size,
            url: data.url,
            htmlUrl: data.html_url,
            downloadUrl: data.download_url,
            type: data.type,
            content,
            encoding: (data as any).encoding
          }
        };
      }
    } catch (error: any) {
      throw new Error(`Error obteniendo contenido: ${error.message}`);
    }
  }

  // Crear issue
  async createIssue(owner: string, repo: string, title: string, body?: string, labels?: string[], assignees?: string[]) {
    try {
      const { data } = await this.octokit.rest.issues.create({
        owner,
        repo,
        title,
        body,
        labels,
        assignees
      });

      return {
        success: true,
        issue: {
          id: data.id,
          number: data.number,
          title: data.title,
          htmlUrl: data.html_url
        },
        message: `Issue #${data.number} creado exitosamente`
      };
    } catch (error: any) {
      throw new Error(`Error creando issue: ${error.message}`);
    }
  }

  // Crear repositorio
  async createRepository(name: string, description?: string, isPrivate: boolean = false) {
    try {
      const { data } = await this.octokit.rest.repos.createForAuthenticatedUser({
        name,
        description,
        private: isPrivate
      });

      return {
        success: true,
        repository: {
          id: data.id,
          name: data.name,
          fullName: data.full_name,
          htmlUrl: data.html_url,
          cloneUrl: data.clone_url
        },
        message: `Repositorio '${name}' creado exitosamente`
      };
    } catch (error: any) {
      throw new Error(`Error creando repositorio: ${error.message}`);
    }
  }

  // Obtener cliente Octokit para operaciones avanzadas
  getOctokit(): Octokit {
    return this.octokit;
  }
}