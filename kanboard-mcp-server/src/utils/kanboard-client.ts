import fetch from 'node-fetch';
import { KanboardConfig, JsonRpcRequest, JsonRpcResponse } from '../types/kanboard.js';

export class KanboardClient {
  private config: KanboardConfig;
  private requestId = 1;

  constructor(config: KanboardConfig) {
    this.config = config;
  }

  private async makeRequest<T = any>(method: string, params?: Record<string, any>): Promise<T> {
    const request: JsonRpcRequest = {
      jsonrpc: '2.0',
      method,
      id: this.requestId++,
      params
    };

    // Use Basic Auth with username and password/token
    const authString = Buffer.from(`${this.config.username || 'apiuser'}:${this.config.apiKey}`).toString('base64');

    const response = await fetch(`${this.config.url}/jsonrpc.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authString}`
      },
      body: JSON.stringify(request)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const jsonResponse: JsonRpcResponse<T> = await response.json() as JsonRpcResponse<T>;

    if (jsonResponse.error) {
      throw new Error(`Kanboard API error: ${jsonResponse.error.message} (code: ${jsonResponse.error.code})`);
    }

    return jsonResponse.result as T;
  }

  // Project methods
  async getAllProjects() {
    return this.makeRequest('getAllProjects');
  }

  async getProject(projectId: number) {
    return this.makeRequest('getProject', { project_id: projectId });
  }

  async createProject(name: string, description?: string) {
    return this.makeRequest('createProject', { name, description });
  }

  async updateProject(projectId: number, name?: string, description?: string) {
    return this.makeRequest('updateProject', { project_id: projectId, name, description });
  }

  async removeProject(projectId: number) {
    return this.makeRequest('removeProject', { project_id: projectId });
  }

  // Task methods
  async createTask(projectId: number, title: string, options?: Record<string, any>) {
    return this.makeRequest('createTask', { project_id: projectId, title, ...options });
  }

  async getTask(taskId: number) {
    return this.makeRequest('getTask', { task_id: taskId });
  }

  async getAllTasks(projectId: number) {
    return this.makeRequest('getAllTasks', { project_id: projectId });
  }

  async updateTask(taskId: number, updates: Record<string, any>) {
    return this.makeRequest('updateTask', { id: taskId, ...updates });
  }

  async moveTaskPosition(projectId: number, taskId: number, columnId: number, position: number, swimlaneId?: number) {
    return this.makeRequest('moveTaskPosition', {
      project_id: projectId,
      task_id: taskId,
      column_id: columnId,
      position,
      swimlane_id: swimlaneId
    });
  }

  async openTask(taskId: number) {
    return this.makeRequest('openTask', { task_id: taskId });
  }

  async closeTask(taskId: number) {
    return this.makeRequest('closeTask', { task_id: taskId });
  }

  async removeTask(taskId: number) {
    return this.makeRequest('removeTask', { task_id: taskId });
  }

  async searchTasks(projectId: number, query: string) {
    return this.makeRequest('searchTasks', { project_id: projectId, query });
  }

  // Column methods
  async getColumns(projectId: number) {
    return this.makeRequest('getColumns', { project_id: projectId });
  }

  async getColumn(columnId: number) {
    return this.makeRequest('getColumn', { column_id: columnId });
  }

  async addColumn(projectId: number, title: string, taskLimit?: number, description?: string) {
    return this.makeRequest('addColumn', {
      project_id: projectId,
      title,
      task_limit: taskLimit,
      description
    });
  }

  async updateColumn(columnId: number, title: string, taskLimit?: number, description?: string) {
    return this.makeRequest('updateColumn', {
      column_id: columnId,
      title,
      task_limit: taskLimit,
      description
    });
  }

  async removeColumn(columnId: number) {
    return this.makeRequest('removeColumn', { column_id: columnId });
  }

  // Swimlane methods
  async getActiveSwimlanes(projectId: number) {
    return this.makeRequest('getActiveSwimlanes', { project_id: projectId });
  }

  async getAllSwimlanes(projectId: number) {
    return this.makeRequest('getAllSwimlanes', { project_id: projectId });
  }

  async getSwimlane(swimlaneId: number) {
    return this.makeRequest('getSwimlane', { swimlane_id: swimlaneId });
  }

  async addSwimlane(projectId: number, name: string, description?: string) {
    return this.makeRequest('addSwimlane', {
      project_id: projectId,
      name,
      description
    });
  }

  async updateSwimlane(swimlaneId: number, name: string, description?: string) {
    return this.makeRequest('updateSwimlane', {
      swimlane_id: swimlaneId,
      name,
      description
    });
  }

  async removeSwimlane(swimlaneId: number) {
    return this.makeRequest('removeSwimlane', { swimlane_id: swimlaneId });
  }

  // Board methods
  async getBoard(projectId: number) {
    return this.makeRequest('getBoard', { project_id: projectId });
  }

  // User methods
  async getAllUsers() {
    return this.makeRequest('getAllUsers');
  }

  async getUser(userId: number) {
    return this.makeRequest('getUser', { user_id: userId });
  }

  async getMe() {
    return this.makeRequest('getMe');
  }
}