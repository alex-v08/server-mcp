// Tipos para el servidor GitHub MCP

export interface GitHubConfig {
  token: string;
  defaultOwner?: string;
  defaultRepo?: string;
  apiBaseUrl?: string;
  apiVersion?: string;
}

export interface RepositoryInfo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  private: boolean;
  owner: {
    login: string;
    type: string;
  };
  htmlUrl: string;
  cloneUrl: string;
  defaultBranch: string;
  language: string;
  stargazersCount: number;
  forksCount: number;
  openIssuesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface IssueInfo {
  id: number;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed';
  user: {
    login: string;
  };
  assignees: Array<{
    login: string;
  }>;
  labels: Array<{
    name: string;
    color: string;
  }>;
  createdAt: string;
  updatedAt: string;
  htmlUrl: string;
}

export interface PullRequestInfo {
  id: number;
  number: number;
  title: string;
  body: string;
  state: 'open' | 'closed' | 'merged';
  user: {
    login: string;
  };
  head: {
    ref: string;
    sha: string;
  };
  base: {
    ref: string;
    sha: string;
  };
  mergeable: boolean;
  createdAt: string;
  updatedAt: string;
  htmlUrl: string;
}

export interface CommitInfo {
  sha: string;
  commit: {
    author: {
      name: string;
      email: string;
      date: string;
    };
    message: string;
  };
  author: {
    login: string;
  };
  htmlUrl: string;
}

export interface BranchInfo {
  name: string;
  commit: {
    sha: string;
    url: string;
  };
  protected: boolean;
}

export interface FileContent {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  htmlUrl: string;
  downloadUrl: string;
  type: 'file' | 'dir';
  content?: string;
  encoding?: string;
}

export interface WorkflowRun {
  id: number;
  name: string;
  status: string;
  conclusion: string;
  workflowId: number;
  headBranch: string;
  headSha: string;
  createdAt: string;
  updatedAt: string;
  htmlUrl: string;
}

export interface Release {
  id: number;
  tagName: string;
  name: string;
  body: string;
  draft: boolean;
  prerelease: boolean;
  createdAt: string;
  publishedAt: string;
  htmlUrl: string;
  tarballUrl: string;
  zipballUrl: string;
}

export interface AuditLogEntry {
  timestamp: string;
  action: string;
  resource: string;
  resourceId?: string;
  user: string;
  success: boolean;
  error?: string;
  executionTime: number;
}

export interface GitHubStats {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  avgResponseTime: number;
  topActions: Array<{
    action: string;
    count: number;
  }>;
  recentActivity: AuditLogEntry[];
}