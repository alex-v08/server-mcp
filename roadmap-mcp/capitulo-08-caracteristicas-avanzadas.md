# Capítulo 8: Características Avanzadas

## Sampling: Usando el LLM del Cliente

### Concepto de Sampling

El sampling permite que tu servidor MCP solicite al cliente que use su LLM para generar texto. Esto es útil para operaciones que requieren capacidades de IA sin tener que integrar tu propio modelo.

### 1. Implementación Básica de Sampling

```typescript
// src/sampling/sampling-manager.ts
import { SamplingRequestSchema } from '@modelcontextprotocol/sdk/types.js';

export class SamplingManager {
  constructor(private server: any) {}
  
  async requestCompletion(prompt: string, options: {
    maxTokens?: number;
    temperature?: number;
    stopSequences?: string[];
  } = {}): Promise<string> {
    const request = {
      method: 'sampling/createMessage',
      params: {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: prompt,
            },
          },
        ],
        maxTokens: options.maxTokens || 1000,
        temperature: options.temperature || 0.7,
        stopSequences: options.stopSequences || [],
      },
    };
    
    try {
      const response = await this.server.request(request);
      return response.content.text;
    } catch (error) {
      throw new Error(`Error en sampling: ${error.message}`);
    }
  }
  
  async analyzeCode(code: string, language: string): Promise<{
    summary: string;
    issues: string[];
    suggestions: string[];
  }> {
    const prompt = `Analiza el siguiente código ${language}:

\`\`\`${language}
${code}
\`\`\`

Responde en formato JSON con:
{
  "summary": "resumen del código",
  "issues": ["lista", "de", "problemas"],
  "suggestions": ["lista", "de", "sugerencias"]
}`;
    
    const response = await this.requestCompletion(prompt, {
      maxTokens: 800,
      temperature: 0.3,
    });
    
    try {
      return JSON.parse(response);
    } catch {
      throw new Error('El LLM no devolvió JSON válido');
    }
  }
  
  async generateDocumentation(
    functionSignature: string,
    functionBody: string
  ): Promise<string> {
    const prompt = `Genera documentación para la siguiente función:

Firma: ${functionSignature}
Cuerpo: ${functionBody}

Incluye:
- Descripción clara de qué hace la función
- Parámetros y sus tipos
- Valor de retorno
- Ejemplos de uso
- Posibles excepciones`;
    
    return await this.requestCompletion(prompt, {
      maxTokens: 600,
      temperature: 0.5,
    });
  }
}
```

### 2. Herramientas con Sampling

```typescript
// src/tools/ai-enhanced-tools.ts
export class AIEnhancedTools {
  constructor(private samplingManager: SamplingManager) {}
  
  // Herramienta que usa IA para generar código
  async generateCode(spec: {
    description: string;
    language: string;
    framework?: string;
    testCases?: string[];
  }): Promise<{
    code: string;
    explanation: string;
    tests?: string;
  }> {
    const { description, language, framework, testCases } = spec;
    
    const prompt = `Genera código ${language}${framework ? ` usando ${framework}` : ''} que cumpla con:

Descripción: ${description}

${testCases ? `Casos de prueba esperados:
${testCases.map((test, i) => `${i + 1}. ${test}`).join('\\n')}` : ''}

Proporciona:
1. El código completo
2. Explicación de la implementación
${testCases ? '3. Tests unitarios' : ''}

Formato de respuesta:
\`\`\`${language}
// código aquí
\`\`\`

Explicación: [explicación aquí]

${testCases ? `Tests:
\`\`\`${language}
// tests aquí
\`\`\`` : ''}`;
    
    const response = await this.samplingManager.requestCompletion(prompt, {
      maxTokens: 1500,
      temperature: 0.7,
    });
    
    return this.parseCodeResponse(response);
  }
  
  // Herramienta que optimiza consultas SQL
  async optimizeSQL(query: string, schema?: string): Promise<{
    optimizedQuery: string;
    improvements: string[];
    performance: string;
  }> {
    const prompt = `Optimiza la siguiente consulta SQL:

\`\`\`sql
${query}
\`\`\`

${schema ? `Esquema de la base de datos:
\`\`\`sql
${schema}
\`\`\`` : ''}

Proporciona:
1. La consulta optimizada
2. Lista de mejoras aplicadas
3. Análisis de rendimiento esperado

Responde en JSON:
{
  "optimizedQuery": "consulta optimizada aquí",
  "improvements": ["mejora 1", "mejora 2"],
  "performance": "análisis de rendimiento"
}`;
    
    const response = await this.samplingManager.requestCompletion(prompt, {
      maxTokens: 800,
      temperature: 0.3,
    });
    
    return JSON.parse(response);
  }
  
  private parseCodeResponse(response: string): {
    code: string;
    explanation: string;
    tests?: string;
  } {
    const codeMatch = response.match(/```\w*\n([\s\S]*?)\n```/);
    const code = codeMatch ? codeMatch[1] : '';
    
    const explanationMatch = response.match(/Explicación:\s*([\s\S]*?)(?=Tests:|$)/);
    const explanation = explanationMatch ? explanationMatch[1].trim() : '';
    
    const testsMatch = response.match(/Tests:\s*```\w*\n([\s\S]*?)\n```/);
    const tests = testsMatch ? testsMatch[1] : undefined;
    
    return { code, explanation, tests };
  }
}
```

## Roots: Gestión de Workspaces

### 1. Sistema de Roots

```typescript
// src/roots/workspace-manager.ts
import { Root } from '@modelcontextprotocol/sdk/types.js';
import fs from 'fs/promises';
import path from 'path';

export class WorkspaceManager {
  private roots = new Map<string, Root>();
  private watchers = new Map<string, any>();
  
  async addRoot(rootPath: string, name?: string): Promise<Root> {
    const normalizedPath = path.resolve(rootPath);
    
    // Verificar que el directorio existe
    try {
      const stats = await fs.stat(normalizedPath);
      if (!stats.isDirectory()) {
        throw new Error('La ruta debe ser un directorio');
      }
    } catch (error) {
      throw new Error(`Directorio no encontrado: ${normalizedPath}`);
    }
    
    const root: Root = {
      uri: `file://${normalizedPath}`,
      name: name || path.basename(normalizedPath),
    };
    
    this.roots.set(root.uri, root);
    await this.startWatching(root);
    
    return root;
  }
  
  async listRoots(): Promise<{ roots: Root[] }> {
    return {
      roots: Array.from(this.roots.values()),
    };
  }
  
  async removeRoot(uri: string): Promise<boolean> {
    const root = this.roots.get(uri);
    if (!root) return false;
    
    this.stopWatching(uri);
    this.roots.delete(uri);
    
    return true;
  }
  
  private async startWatching(root: Root): Promise<void> {
    const rootPath = root.uri.replace('file://', '');
    
    try {
      const fs = require('fs');
      const watcher = fs.watch(rootPath, { recursive: true }, (eventType: string, filename: string) => {
        this.handleFileChange(root, eventType, filename);
      });
      
      this.watchers.set(root.uri, watcher);
    } catch (error) {
      console.error(`Error watching root ${root.uri}:`, error);
    }
  }
  
  private stopWatching(uri: string): void {
    const watcher = this.watchers.get(uri);
    if (watcher) {
      watcher.close();
      this.watchers.delete(uri);
    }
  }
  
  private handleFileChange(root: Root, eventType: string, filename: string): void {
    // Notificar a los clientes sobre cambios en el workspace
    console.log(`File ${eventType} in ${root.name}: ${filename}`);
    // En una implementación real, enviarías notificaciones a los clientes
  }
  
  async getWorkspaceInfo(rootUri: string): Promise<{
    totalFiles: number;
    totalSize: number;
    languages: Record<string, number>;
    structure: any;
  }> {
    const root = this.roots.get(rootUri);
    if (!root) {
      throw new Error(`Root no encontrado: ${rootUri}`);
    }
    
    const rootPath = root.uri.replace('file://', '');
    return await this.analyzeWorkspace(rootPath);
  }
  
  private async analyzeWorkspace(rootPath: string): Promise<{
    totalFiles: number;
    totalSize: number;
    languages: Record<string, number>;
    structure: any;
  }> {
    let totalFiles = 0;
    let totalSize = 0;
    const languages: Record<string, number> = {};
    
    const analyzeDirectory = async (dirPath: string): Promise<any> => {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      const structure: any = { directories: {}, files: [] };
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory() && !entry.name.startsWith('.')) {
          structure.directories[entry.name] = await analyzeDirectory(fullPath);
        } else if (entry.isFile()) {
          const stats = await fs.stat(fullPath);
          totalFiles++;
          totalSize += stats.size;
          
          const ext = path.extname(entry.name).toLowerCase();
          languages[ext] = (languages[ext] || 0) + 1;
          
          structure.files.push({
            name: entry.name,
            size: stats.size,
            modified: stats.mtime,
          });
        }
      }
      
      return structure;
    };
    
    const structure = await analyzeDirectory(rootPath);
    
    return {
      totalFiles,
      totalSize,
      languages,
      structure,
    };
  }
}
```

### 2. Herramientas de Workspace

```typescript
// src/tools/workspace-tools.ts
export class WorkspaceTools {
  constructor(
    private workspaceManager: WorkspaceManager,
    private samplingManager: SamplingManager
  ) {}
  
  async analyzeProject(rootUri: string): Promise<{
    summary: string;
    architecture: string;
    technologies: string[];
    recommendations: string[];
  }> {
    const workspaceInfo = await this.workspaceManager.getWorkspaceInfo(rootUri);
    
    // Usar IA para analizar la estructura del proyecto
    const prompt = `Analiza el siguiente proyecto basándote en su estructura:

Total de archivos: ${workspaceInfo.totalFiles}
Tamaño total: ${Math.round(workspaceInfo.totalSize / 1024)} KB

Lenguajes/extensiones encontrados:
${Object.entries(workspaceInfo.languages)
  .map(([ext, count]) => `${ext || 'sin extensión'}: ${count} archivos`)
  .join('\\n')}

Estructura del proyecto:
${JSON.stringify(workspaceInfo.structure, null, 2)}

Proporciona un análisis en JSON con:
{
  "summary": "resumen del proyecto",
  "architecture": "patrón arquitectónico identificado",
  "technologies": ["tecnologías", "identificadas"],
  "recommendations": ["recomendaciones", "para", "mejoras"]
}`;
    
    const response = await this.samplingManager.requestCompletion(prompt, {
      maxTokens: 1000,
      temperature: 0.5,
    });
    
    return JSON.parse(response);
  }
  
  async generateProjectDocumentation(rootUri: string): Promise<string> {
    const analysis = await this.analyzeProject(rootUri);
    
    const prompt = `Basándote en este análisis de proyecto, genera un README.md completo:

${JSON.stringify(analysis, null, 2)}

El README debe incluir:
1. Título y descripción del proyecto
2. Tecnologías utilizadas
3. Estructura del proyecto
4. Instrucciones de instalación
5. Instrucciones de uso
6. Contribución
7. Licencia

Usa formato Markdown apropiado.`;
    
    return await this.samplingManager.requestCompletion(prompt, {
      maxTokens: 1200,
      temperature: 0.6,
    });
  }
}
```

## Protocolos Personalizados

### 1. Extensiones del Protocolo

```typescript
// src/protocols/custom-protocol.ts
interface CustomCapabilities {
  customFeature?: {
    version: string;
    supportedOperations: string[];
  };
  enhancedTools?: {
    asyncExecution: boolean;
    streamingResults: boolean;
  };
}

export class CustomProtocolServer {
  private customHandlers = new Map<string, Function>();
  
  registerCustomHandler(method: string, handler: Function): void {
    this.customHandlers.set(method, handler);
  }
  
  async handleCustomRequest(method: string, params: any): Promise<any> {
    const handler = this.customHandlers.get(method);
    if (!handler) {
      throw new Error(`Método personalizado no soportado: ${method}`);
    }
    
    return await handler(params);
  }
  
  getCustomCapabilities(): CustomCapabilities {
    return {
      customFeature: {
        version: '1.0.0',
        supportedOperations: Array.from(this.customHandlers.keys()),
      },
      enhancedTools: {
        asyncExecution: true,
        streamingResults: true,
      },
    };
  }
}

// Ejemplo de uso
const customServer = new CustomProtocolServer();

customServer.registerCustomHandler('custom/analyze_sentiment', async (params) => {
  const { text } = params;
  // Implementar análisis de sentimientos
  return {
    sentiment: 'positive',
    confidence: 0.85,
    keywords: ['good', 'excellent', 'amazing'],
  };
});

customServer.registerCustomHandler('custom/batch_process', async (params) => {
  const { operations } = params;
  const results = [];
  
  for (const operation of operations) {
    // Procesar cada operación
    const result = await processOperation(operation);
    results.push(result);
  }
  
  return { results, processedCount: results.length };
});
```

### 2. Middleware y Interceptores

```typescript
// src/middleware/request-interceptor.ts
interface RequestContext {
  method: string;
  params: any;
  timestamp: number;
  clientId?: string;
}

type Middleware = (context: RequestContext, next: () => Promise<any>) => Promise<any>;

export class MiddlewareManager {
  private middlewares: Middleware[] = [];
  
  use(middleware: Middleware): void {
    this.middlewares.push(middleware);
  }
  
  async execute(context: RequestContext, handler: () => Promise<any>): Promise<any> {
    let index = 0;
    
    const next = async (): Promise<any> => {
      if (index >= this.middlewares.length) {
        return await handler();
      }
      
      const middleware = this.middlewares[index++];
      return await middleware(context, next);
    };
    
    return await next();
  }
}

// Middleware de logging
const loggingMiddleware: Middleware = async (context, next) => {
  console.log(`[${new Date().toISOString()}] ${context.method}`, context.params);
  
  const startTime = Date.now();
  try {
    const result = await next();
    const duration = Date.now() - startTime;
    console.log(`[${new Date().toISOString()}] ${context.method} completed in ${duration}ms`);
    return result;
  } catch (error) {
    const duration = Date.now() - startTime;
    console.error(`[${new Date().toISOString()}] ${context.method} failed in ${duration}ms:`, error);
    throw error;
  }
};

// Middleware de autenticación
const authMiddleware: Middleware = async (context, next) => {
  const { method, params } = context;
  
  // Verificar si el método requiere autenticación
  const protectedMethods = ['tools/call', 'resources/read'];
  
  if (protectedMethods.includes(method)) {
    const token = params.meta?.authToken;
    if (!isValidToken(token)) {
      throw new Error('Token de autenticación inválido');
    }
  }
  
  return await next();
};

// Middleware de rate limiting
const rateLimitMiddleware: Middleware = async (context, next) => {
  const clientId = context.clientId || 'unknown';
  
  if (!rateLimiter.isAllowed(clientId)) {
    throw new Error('Rate limit excedido');
  }
  
  return await next();
};
```

## Integraciones Avanzadas

### 1. Integración con Bases de Datos

```typescript
// src/integrations/database-integration.ts
import { Pool } from 'pg';
import { Database } from 'sqlite3';

export class DatabaseIntegration {
  private connections = new Map<string, any>();
  
  async addConnection(name: string, config: {
    type: 'postgresql' | 'sqlite' | 'mysql';
    connectionString?: string;
    host?: string;
    port?: number;
    database?: string;
    username?: string;
    password?: string;
  }): Promise<void> {
    switch (config.type) {
      case 'postgresql':
        const pgPool = new Pool({
          connectionString: config.connectionString,
          host: config.host,
          port: config.port,
          database: config.database,
          user: config.username,
          password: config.password,
        });
        this.connections.set(name, { type: 'postgresql', pool: pgPool });
        break;
        
      case 'sqlite':
        const sqlite = new Database(config.database || ':memory:');
        this.connections.set(name, { type: 'sqlite', db: sqlite });
        break;
        
      default:
        throw new Error(`Tipo de base de datos no soportado: ${config.type}`);
    }
  }
  
  async executeQuery(connectionName: string, query: string, params: any[] = []): Promise<any> {
    const connection = this.connections.get(connectionName);
    if (!connection) {
      throw new Error(`Conexión no encontrada: ${connectionName}`);
    }
    
    switch (connection.type) {
      case 'postgresql':
        const pgResult = await connection.pool.query(query, params);
        return {
          rows: pgResult.rows,
          rowCount: pgResult.rowCount,
        };
        
      case 'sqlite':
        return new Promise((resolve, reject) => {
          if (query.trim().toUpperCase().startsWith('SELECT')) {
            connection.db.all(query, params, (err: any, rows: any) => {
              if (err) reject(err);
              else resolve({ rows, rowCount: rows.length });
            });
          } else {
            connection.db.run(query, params, function(err: any) {
              if (err) reject(err);
              else resolve({ rowCount: this.changes, lastID: this.lastID });
            });
          }
        });
        
      default:
        throw new Error(`Tipo de conexión no soportado: ${connection.type}`);
    }
  }
}
```

### 2. Integración con APIs Externas

```typescript
// src/integrations/api-integration.ts
export class APIIntegration {
  private apiConfigs = new Map<string, {
    baseUrl: string;
    apiKey?: string;
    headers?: Record<string, string>;
    rateLimits?: {
      requestsPerMinute: number;
      requestsPerHour: number;
    };
  }>();
  
  private requestCounts = new Map<string, {
    minute: { count: number; resetTime: number };
    hour: { count: number; resetTime: number };
  }>();
  
  registerAPI(name: string, config: {
    baseUrl: string;
    apiKey?: string;
    headers?: Record<string, string>;
    rateLimits?: {
      requestsPerMinute: number;
      requestsPerHour: number;
    };
  }): void {
    this.apiConfigs.set(name, config);
    this.requestCounts.set(name, {
      minute: { count: 0, resetTime: Date.now() + 60000 },
      hour: { count: 0, resetTime: Date.now() + 3600000 },
    });
  }
  
  async callAPI(apiName: string, endpoint: string, options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    params?: Record<string, any>;
    body?: any;
  } = {}): Promise<any> {
    const config = this.apiConfigs.get(apiName);
    if (!config) {
      throw new Error(`API no configurada: ${apiName}`);
    }
    
    // Verificar rate limits
    this.checkRateLimit(apiName);
    
    const { method = 'GET', params, body } = options;
    const url = new URL(endpoint, config.baseUrl);
    
    if (params && method === 'GET') {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config.headers,
    };
    
    if (config.apiKey) {
      headers['Authorization'] = `Bearer ${config.apiKey}`;
    }
    
    const response = await fetch(url.toString(), {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    
    if (!response.ok) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }
    
    // Actualizar contadores de rate limit
    this.updateRateLimit(apiName);
    
    return await response.json();
  }
  
  private checkRateLimit(apiName: string): void {
    const config = this.apiConfigs.get(apiName);
    const counts = this.requestCounts.get(apiName);
    
    if (!config?.rateLimits || !counts) return;
    
    const now = Date.now();
    
    // Reset contadores si es necesario
    if (now > counts.minute.resetTime) {
      counts.minute = { count: 0, resetTime: now + 60000 };
    }
    if (now > counts.hour.resetTime) {
      counts.hour = { count: 0, resetTime: now + 3600000 };
    }
    
    // Verificar límites
    if (counts.minute.count >= config.rateLimits.requestsPerMinute) {
      throw new Error('Rate limit por minuto excedido');
    }
    if (counts.hour.count >= config.rateLimits.requestsPerHour) {
      throw new Error('Rate limit por hora excedido');
    }
  }
  
  private updateRateLimit(apiName: string): void {
    const counts = this.requestCounts.get(apiName);
    if (counts) {
      counts.minute.count++;
      counts.hour.count++;
    }
  }
}
```

## Sistema de Plugins

### 1. Arquitectura de Plugins

```typescript
// src/plugins/plugin-system.ts
interface Plugin {
  name: string;
  version: string;
  initialize(server: any): Promise<void>;
  cleanup?(): Promise<void>;
  getCapabilities?(): Record<string, any>;
}

export class PluginManager {
  private plugins = new Map<string, Plugin>();
  private loadedPlugins = new Set<string>();
  
  async loadPlugin(plugin: Plugin): Promise<void> {
    if (this.loadedPlugins.has(plugin.name)) {
      throw new Error(`Plugin ya cargado: ${plugin.name}`);
    }
    
    try {
      await plugin.initialize(this);
      this.plugins.set(plugin.name, plugin);
      this.loadedPlugins.add(plugin.name);
      
      console.log(`Plugin cargado: ${plugin.name} v${plugin.version}`);
    } catch (error) {
      throw new Error(`Error cargando plugin ${plugin.name}: ${error.message}`);
    }
  }
  
  async unloadPlugin(name: string): Promise<void> {
    const plugin = this.plugins.get(name);
    if (!plugin) {
      throw new Error(`Plugin no encontrado: ${name}`);
    }
    
    if (plugin.cleanup) {
      await plugin.cleanup();
    }
    
    this.plugins.delete(name);
    this.loadedPlugins.delete(name);
    
    console.log(`Plugin descargado: ${name}`);
  }
  
  getLoadedPlugins(): Array<{ name: string; version: string; capabilities?: Record<string, any> }> {
    return Array.from(this.plugins.values()).map(plugin => ({
      name: plugin.name,
      version: plugin.version,
      capabilities: plugin.getCapabilities?.(),
    }));
  }
  
  async reloadPlugin(name: string): Promise<void> {
    const plugin = this.plugins.get(name);
    if (plugin) {
      await this.unloadPlugin(name);
      await this.loadPlugin(plugin);
    }
  }
}
```

### 2. Ejemplo de Plugin

```typescript
// src/plugins/example-plugin.ts
export class LoggingPlugin implements Plugin {
  name = 'logging-plugin';
  version = '1.0.0';
  
  private logBuffer: Array<{ timestamp: Date; level: string; message: string; data?: any }> = [];
  private maxBufferSize = 1000;
  
  async initialize(server: any): Promise<void> {
    // Registrar herramientas del plugin
    server.setRequestHandler('tools/call', this.wrapWithLogging(
      server.getRequestHandler('tools/call')
    ));
    
    // Agregar herramientas propias
    this.registerLogTools(server);
  }
  
  private wrapWithLogging(originalHandler: Function) {
    return async (request: any) => {
      const startTime = Date.now();
      
      this.log('info', 'Tool execution started', {
        tool: request.params.name,
        params: request.params.arguments,
      });
      
      try {
        const result = await originalHandler(request);
        const duration = Date.now() - startTime;
        
        this.log('info', 'Tool execution completed', {
          tool: request.params.name,
          duration: `${duration}ms`,
          success: true,
        });
        
        return result;
      } catch (error) {
        const duration = Date.now() - startTime;
        
        this.log('error', 'Tool execution failed', {
          tool: request.params.name,
          duration: `${duration}ms`,
          error: error.message,
        });
        
        throw error;
      }
    };
  }
  
  private registerLogTools(server: any): void {
    // Herramienta para obtener logs
    server.registerTool({
      name: 'get_logs',
      description: 'Obtiene los logs del sistema',
      inputSchema: {
        type: 'object',
        properties: {
          level: {
            type: 'string',
            enum: ['debug', 'info', 'warn', 'error'],
            description: 'Filtrar por nivel de log',
          },
          limit: {
            type: 'number',
            description: 'Número máximo de logs a devolver',
            default: 100,
          },
        },
      },
    }, async (params: any) => {
      const { level, limit = 100 } = params;
      
      let logs = this.logBuffer;
      
      if (level) {
        logs = logs.filter(log => log.level === level);
      }
      
      logs = logs.slice(-limit);
      
      return {
        content: [{
          type: 'text',
          text: JSON.stringify(logs, null, 2),
        }],
      };
    });
  }
  
  private log(level: string, message: string, data?: any): void {
    const entry = {
      timestamp: new Date(),
      level,
      message,
      data,
    };
    
    this.logBuffer.push(entry);
    
    // Mantener el buffer dentro del límite
    if (this.logBuffer.length > this.maxBufferSize) {
      this.logBuffer = this.logBuffer.slice(-this.maxBufferSize);
    }
  }
  
  getCapabilities(): Record<string, any> {
    return {
      logging: {
        bufferSize: this.maxBufferSize,
        supportedLevels: ['debug', 'info', 'warn', 'error'],
      },
    };
  }
  
  async cleanup(): Promise<void> {
    this.logBuffer = [];
  }
}
```

## Monitoreo y Observabilidad

### 1. Métricas del Servidor

```typescript
// src/monitoring/metrics.ts
export class MetricsCollector {
  private metrics = {
    requests: {
      total: 0,
      successful: 0,
      failed: 0,
      averageResponseTime: 0,
    },
    tools: new Map<string, {
      calls: number;
      averageExecutionTime: number;
      errors: number;
    }>(),
    resources: new Map<string, {
      reads: number;
      cacheHits: number;
      cacheMisses: number;
    }>(),
    memory: {
      heapUsed: 0,
      heapTotal: 0,
      external: 0,
    },
  };
  
  recordRequest(success: boolean, responseTime: number): void {
    this.metrics.requests.total++;
    
    if (success) {
      this.metrics.requests.successful++;
    } else {
      this.metrics.requests.failed++;
    }
    
    // Actualizar tiempo promedio de respuesta
    const total = this.metrics.requests.total;
    this.metrics.requests.averageResponseTime = 
      (this.metrics.requests.averageResponseTime * (total - 1) + responseTime) / total;
  }
  
  recordToolExecution(toolName: string, executionTime: number, success: boolean): void {
    if (!this.metrics.tools.has(toolName)) {
      this.metrics.tools.set(toolName, {
        calls: 0,
        averageExecutionTime: 0,
        errors: 0,
      });
    }
    
    const toolMetrics = this.metrics.tools.get(toolName)!;
    toolMetrics.calls++;
    
    if (!success) {
      toolMetrics.errors++;
    }
    
    // Actualizar tiempo promedio de ejecución
    toolMetrics.averageExecutionTime = 
      (toolMetrics.averageExecutionTime * (toolMetrics.calls - 1) + executionTime) / toolMetrics.calls;
  }
  
  recordResourceAccess(resourceUri: string, cacheHit: boolean): void {
    if (!this.metrics.resources.has(resourceUri)) {
      this.metrics.resources.set(resourceUri, {
        reads: 0,
        cacheHits: 0,
        cacheMisses: 0,
      });
    }
    
    const resourceMetrics = this.metrics.resources.get(resourceUri)!;
    resourceMetrics.reads++;
    
    if (cacheHit) {
      resourceMetrics.cacheHits++;
    } else {
      resourceMetrics.cacheMisses++;
    }
  }
  
  updateMemoryMetrics(): void {
    const memUsage = process.memoryUsage();
    this.metrics.memory = {
      heapUsed: memUsage.heapUsed,
      heapTotal: memUsage.heapTotal,
      external: memUsage.external,
    };
  }
  
  getMetrics(): any {
    this.updateMemoryMetrics();
    
    return {
      ...this.metrics,
      tools: Object.fromEntries(this.metrics.tools),
      resources: Object.fromEntries(this.metrics.resources),
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    };
  }
  
  reset(): void {
    this.metrics.requests = {
      total: 0,
      successful: 0,
      failed: 0,
      averageResponseTime: 0,
    };
    this.metrics.tools.clear();
    this.metrics.resources.clear();
  }
}
```

## Próximo Capítulo

En el Capítulo 9, veremos cómo integrar nuestros servidores con diferentes clientes:
- Configuración con Claude Desktop
- Integración con VS Code
- Uso con otros clientes MCP
- Deployment y distribución
- Debugging de integraciones

---

**Características Avanzadas Cubiertas**:
- ✅ Sampling para usar IA del cliente
- ✅ Roots para gestión de workspaces  
- ✅ Protocolos personalizados
- ✅ Sistema de middleware
- ✅ Integraciones con databases y APIs
- ✅ Arquitectura de plugins
- ✅ Monitoreo y métricas