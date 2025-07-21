# Capítulo 6: Trabajando con Resources

## Conceptos Fundamentales de Resources

### ¿Qué son los Resources?

Los Resources en MCP son fuentes de datos que el cliente puede leer. A diferencia de las Tools que ejecutan acciones, los Resources proporcionan información que puede ser consumida por el modelo.

### Características de los Resources

- **URI-based**: Cada recurso tiene un URI único
- **Inmutables**: El contenido no cambia a través de MCP (usar Tools para modificar)
- **Tipados**: Incluyen información sobre el tipo de contenido (MIME type)
- **Opcionales**: Pueden soportar subscripciones para cambios

## Implementación Básica de Resources

### 1. Estructura Base

```typescript
// src/handlers/resources.ts
import { Resource, ResourceTemplate } from '@modelcontextprotocol/sdk/types.js';

export class ResourceManager {
  private resources: Map<string, Resource> = new Map();
  private subscribers: Map<string, Set<string>> = new Map();
  
  // Registrar un recurso
  registerResource(resource: Resource): void {
    this.resources.set(resource.uri, resource);
  }
  
  // Listar todos los recursos
  async listResources(): Promise<{ resources: Resource[] }> {
    return {
      resources: Array.from(this.resources.values())
    };
  }
  
  // Leer contenido de un recurso
  async readResource(uri: string): Promise<any> {
    const resource = this.resources.get(uri);
    if (!resource) {
      throw new Error(`Recurso no encontrado: ${uri}`);
    }
    
    return await this.fetchResourceContent(resource);
  }
  
  private async fetchResourceContent(resource: Resource): Promise<any> {
    // Implementación específica según el tipo de recurso
    throw new Error('Método debe ser implementado por subclases');
  }
}
```

### 2. Resources de Archivos

```typescript
// src/resources/file-resources.ts
import fs from 'fs/promises';
import path from 'path';
import { Resource } from '@modelcontextprotocol/sdk/types.js';

export class FileResourceManager extends ResourceManager {
  private basePath: string;
  private allowedExtensions: Set<string>;
  
  constructor(basePath: string, allowedExtensions: string[] = []) {
    super();
    this.basePath = path.resolve(basePath);
    this.allowedExtensions = new Set(allowedExtensions);
  }
  
  async scanDirectory(): Promise<void> {
    await this.scanDirectoryRecursive(this.basePath);
  }
  
  private async scanDirectoryRecursive(dirPath: string): Promise<void> {
    try {
      const entries = await fs.readdir(dirPath, { withFileTypes: true });
      
      for (const entry of entries) {
        const fullPath = path.join(dirPath, entry.name);
        
        if (entry.isDirectory()) {
          await this.scanDirectoryRecursive(fullPath);
        } else if (entry.isFile()) {
          await this.addFileResource(fullPath);
        }
      }
    } catch (error) {
      console.error(`Error escaneando directorio ${dirPath}:`, error);
    }
  }
  
  private async addFileResource(filePath: string): Promise<void> {
    const ext = path.extname(filePath).toLowerCase();
    
    if (this.allowedExtensions.size > 0 && !this.allowedExtensions.has(ext)) {
      return;
    }
    
    const stats = await fs.stat(filePath);
    const relativePath = path.relative(this.basePath, filePath);
    const uri = `file://${relativePath.replace(/\\\\/g, '/')}`;
    
    const resource: Resource = {
      uri,
      name: path.basename(filePath),
      description: `Archivo: ${relativePath}`,
      mimeType: this.getMimeType(ext),
      metadata: {
        size: stats.size,
        modified: stats.mtime.toISOString(),
        path: filePath,
      },
    };
    
    this.registerResource(resource);
  }
  
  private getMimeType(extension: string): string {
    const mimeTypes: Record<string, string> = {
      '.txt': 'text/plain',
      '.md': 'text/markdown',
      '.json': 'application/json',
      '.js': 'text/javascript',
      '.ts': 'text/typescript',
      '.html': 'text/html',
      '.css': 'text/css',
      '.xml': 'application/xml',
      '.csv': 'text/csv',
      '.log': 'text/plain',
    };
    
    return mimeTypes[extension] || 'application/octet-stream';
  }
  
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    const filePath = resource.metadata?.path as string;
    
    try {
      const content = await fs.readFile(filePath, 'utf8');
      
      return {
        contents: [{
          uri: resource.uri,
          mimeType: resource.mimeType,
          text: content,
        }],
      };
    } catch (error) {
      throw new Error(`Error leyendo archivo: ${error.message}`);
    }
  }
}
```

### 3. Resources de Base de Datos

```typescript
// src/resources/database-resources.ts
import { Database } from 'sqlite';

export class DatabaseResourceManager extends ResourceManager {
  constructor(private db: Database) {
    super();
    this.initializeResources();
  }
  
  private async initializeResources(): Promise<void> {
    // Listar todas las tablas
    const tables = await this.db.all(`
      SELECT name FROM sqlite_master 
      WHERE type='table' AND name NOT LIKE 'sqlite_%'
    `);
    
    for (const table of tables) {
      await this.addTableResource(table.name);
    }
  }
  
  private async addTableResource(tableName: string): Promise<void> {
    // Obtener información de la tabla
    const tableInfo = await this.db.all(`PRAGMA table_info(${tableName})`);
    const rowCount = await this.db.get(`SELECT COUNT(*) as count FROM ${tableName}`);
    
    const resource: Resource = {
      uri: `sqlite://table/${tableName}`,
      name: `Tabla: ${tableName}`,
      description: `Tabla de base de datos con ${rowCount.count} registros`,
      mimeType: 'application/json',
      metadata: {
        tableName,
        columns: tableInfo.map((col: any) => ({
          name: col.name,
          type: col.type,
          notNull: col.notnull === 1,
          primaryKey: col.pk === 1,
        })),
        rowCount: rowCount.count,
      },
    };
    
    this.registerResource(resource);
    
    // También agregar recurso para el esquema
    const schemaResource: Resource = {
      uri: `sqlite://schema/${tableName}`,
      name: `Esquema: ${tableName}`,
      description: `Estructura de la tabla ${tableName}`,
      mimeType: 'application/json',
      metadata: {
        tableName,
        schema: tableInfo,
      },
    };
    
    this.registerResource(schemaResource);
  }
  
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    const [, type, tableName] = resource.uri.split('/');
    
    if (type === 'table') {
      // Devolver datos de la tabla (limitados)
      const rows = await this.db.all(`SELECT * FROM ${tableName} LIMIT 100`);
      
      return {
        contents: [{
          uri: resource.uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            table: tableName,
            rows,
            totalRows: resource.metadata?.rowCount,
            note: rows.length === 100 ? 'Mostrando solo los primeros 100 registros' : undefined,
          }, null, 2),
        }],
      };
    } else if (type === 'schema') {
      // Devolver esquema de la tabla
      return {
        contents: [{
          uri: resource.uri,
          mimeType: 'application/json',
          text: JSON.stringify({
            table: tableName,
            schema: resource.metadata?.schema,
          }, null, 2),
        }],
      };
    }
    
    throw new Error(`Tipo de recurso no soportado: ${type}`);
  }
}
```

## Resources Dinámicos

### 1. API Resources

```typescript
// src/resources/api-resources.ts
export class ApiResourceManager extends ResourceManager {
  private cache = new Map<string, { data: any; expires: number }>();
  
  constructor(private apiConfig: {
    baseUrl: string;
    apiKey?: string;
    endpoints: Array<{
      name: string;
      path: string;
      description: string;
      cacheTtl?: number;
    }>;
  }) {
    super();
    this.initializeApiResources();
  }
  
  private initializeApiResources(): void {
    for (const endpoint of this.apiConfig.endpoints) {
      const resource: Resource = {
        uri: `api://${endpoint.name}`,
        name: endpoint.name,
        description: endpoint.description,
        mimeType: 'application/json',
        metadata: {
          endpoint: endpoint.path,
          cacheTtl: endpoint.cacheTtl || 300000, // 5 minutos default
        },
      };
      
      this.registerResource(resource);
    }
  }
  
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    const cacheKey = resource.uri;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() < cached.expires) {
      return {
        contents: [{
          uri: resource.uri,
          mimeType: 'application/json',
          text: JSON.stringify(cached.data, null, 2),
        }],
      };
    }
    
    // Hacer llamada a la API
    const endpoint = resource.metadata?.endpoint as string;
    const url = `${this.apiConfig.baseUrl}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (this.apiConfig.apiKey) {
      headers['Authorization'] = `Bearer ${this.apiConfig.apiKey}`;
    }
    
    try {
      const response = await fetch(url, { headers });
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      
      // Guardar en cache
      const ttl = resource.metadata?.cacheTtl as number;
      this.cache.set(cacheKey, {
        data,
        expires: Date.now() + ttl,
      });
      
      return {
        contents: [{
          uri: resource.uri,
          mimeType: 'application/json',
          text: JSON.stringify(data, null, 2),
        }],
      };
    } catch (error) {
      throw new Error(`Error fetching API resource: ${error.message}`);
    }
  }
}
```

### 2. Resources Virtuales

```typescript
// src/resources/virtual-resources.ts
export class VirtualResourceManager extends ResourceManager {
  constructor() {
    super();
    this.initializeVirtualResources();
  }
  
  private initializeVirtualResources(): void {
    // Recurso de estado del sistema
    this.registerResource({
      uri: 'virtual://system/status',
      name: 'Estado del Sistema',
      description: 'Información en tiempo real del sistema',
      mimeType: 'application/json',
    });
    
    // Recurso de configuración
    this.registerResource({
      uri: 'virtual://config/current',
      name: 'Configuración Actual',
      description: 'Configuración actual del servidor MCP',
      mimeType: 'application/json',
    });
    
    // Recurso de logs recientes
    this.registerResource({
      uri: 'virtual://logs/recent',
      name: 'Logs Recientes',
      description: 'Últimos 100 logs del servidor',
      mimeType: 'text/plain',
    });
  }
  
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    const [, category, type] = resource.uri.split('/');
    
    switch (`${category}/${type}`) {
      case 'system/status':
        return this.getSystemStatus(resource);
      case 'config/current':
        return this.getCurrentConfig(resource);
      case 'logs/recent':
        return this.getRecentLogs(resource);
      default:
        throw new Error(`Recurso virtual no encontrado: ${resource.uri}`);
    }
  }
  
  private async getSystemStatus(resource: Resource): Promise<any> {
    const status = {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      pid: process.pid,
      platform: process.platform,
      nodeVersion: process.version,
      cpuUsage: process.cpuUsage(),
    };
    
    return {
      contents: [{
        uri: resource.uri,
        mimeType: 'application/json',
        text: JSON.stringify(status, null, 2),
      }],
    };
  }
  
  private async getCurrentConfig(resource: Resource): Promise<any> {
    const config = {
      environment: process.env.NODE_ENV || 'development',
      debug: process.env.DEBUG === 'true',
      logLevel: process.env.LOG_LEVEL || 'info',
      // Agregar más configuraciones según necesidades
    };
    
    return {
      contents: [{
        uri: resource.uri,
        mimeType: 'application/json',
        text: JSON.stringify(config, null, 2),
      }],
    };
  }
  
  private async getRecentLogs(resource: Resource): Promise<any> {
    // En una implementación real, esto leería de un sistema de logging
    const logs = [
      '[INFO] Servidor iniciado',
      '[DEBUG] Recurso solicitado: virtual://system/status',
      '[INFO] Cliente conectado',
      // ... más logs
    ];
    
    return {
      contents: [{
        uri: resource.uri,
        mimeType: 'text/plain',
        text: logs.join('\\n'),
      }],
    };
  }
}
```

## Subscripciones y Notificaciones

### Sistema de Subscripciones

```typescript
// src/resources/subscription-manager.ts
export class SubscriptionManager {
  private subscriptions = new Map<string, Set<string>>();
  private watchers = new Map<string, any>();
  
  subscribe(resourceUri: string, clientId: string): void {
    if (!this.subscriptions.has(resourceUri)) {
      this.subscriptions.set(resourceUri, new Set());
      this.startWatching(resourceUri);
    }
    
    this.subscriptions.get(resourceUri)!.add(clientId);
  }
  
  unsubscribe(resourceUri: string, clientId: string): void {
    const subscribers = this.subscriptions.get(resourceUri);
    if (subscribers) {
      subscribers.delete(clientId);
      
      if (subscribers.size === 0) {
        this.subscriptions.delete(resourceUri);
        this.stopWatching(resourceUri);
      }
    }
  }
  
  private startWatching(resourceUri: string): void {
    if (resourceUri.startsWith('file://')) {
      this.watchFile(resourceUri);
    } else if (resourceUri.startsWith('api://')) {
      this.watchApi(resourceUri);
    }
  }
  
  private watchFile(resourceUri: string): void {
    const fs = require('fs');
    const filePath = resourceUri.replace('file://', '');
    
    const watcher = fs.watch(filePath, (eventType: string) => {
      if (eventType === 'change') {
        this.notifySubscribers(resourceUri);
      }
    });
    
    this.watchers.set(resourceUri, watcher);
  }
  
  private watchApi(resourceUri: string): void {
    // Polling para APIs (en un caso real, podrías usar webhooks)
    const intervalId = setInterval(() => {
      this.notifySubscribers(resourceUri);
    }, 60000); // Check cada minuto
    
    this.watchers.set(resourceUri, intervalId);
  }
  
  private stopWatching(resourceUri: string): void {
    const watcher = this.watchers.get(resourceUri);
    if (watcher) {
      if (typeof watcher.close === 'function') {
        watcher.close();
      } else {
        clearInterval(watcher);
      }
      this.watchers.delete(resourceUri);
    }
  }
  
  private notifySubscribers(resourceUri: string): void {
    const subscribers = this.subscriptions.get(resourceUri);
    if (subscribers) {
      // En una implementación real, enviarías notificaciones a los clientes
      console.log(`Notificando cambio en ${resourceUri} a ${subscribers.size} clientes`);
    }
  }
}
```

## Optimización y Performance

### 1. Cache Inteligente

```typescript
// src/resources/smart-cache.ts
interface CacheEntry {
  data: any;
  timestamp: number;
  hits: number;
  lastAccess: number;
  size: number;
}

export class SmartCache {
  private cache = new Map<string, CacheEntry>();
  private maxSize: number;
  private currentSize: number = 0;
  
  constructor(maxSize: number = 50 * 1024 * 1024) { // 50MB default
    this.maxSize = maxSize;
  }
  
  set(key: string, data: any, ttl: number = 300000): void {
    const size = this.calculateSize(data);
    
    // Si el item es muy grande, no lo cacheamos
    if (size > this.maxSize * 0.1) {
      return;
    }
    
    // Evict if necessary
    this.evictIfNeeded(size);
    
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      hits: 0,
      lastAccess: Date.now(),
      size,
    };
    
    this.cache.set(key, entry);
    this.currentSize += size;
  }
  
  get(key: string): any | undefined {
    const entry = this.cache.get(key);
    if (!entry) return undefined;
    
    // Check TTL
    if (Date.now() - entry.timestamp > 300000) {
      this.delete(key);
      return undefined;
    }
    
    // Update access stats
    entry.hits++;
    entry.lastAccess = Date.now();
    
    return entry.data;
  }
  
  private evictIfNeeded(newSize: number): void {
    while (this.currentSize + newSize > this.maxSize && this.cache.size > 0) {
      // Estrategia LFU (Least Frequently Used) con factor de tiempo
      let leastValuable: string | null = null;
      let lowestScore = Infinity;
      
      for (const [key, entry] of this.cache.entries()) {
        const age = Date.now() - entry.lastAccess;
        const score = entry.hits / (age / 1000); // hits per second
        
        if (score < lowestScore) {
          lowestScore = score;
          leastValuable = key;
        }
      }
      
      if (leastValuable) {
        this.delete(leastValuable);
      }
    }
  }
  
  private calculateSize(data: any): number {
    return JSON.stringify(data).length * 2; // Rough estimation
  }
  
  private delete(key: string): void {
    const entry = this.cache.get(key);
    if (entry) {
      this.currentSize -= entry.size;
      this.cache.delete(key);
    }
  }
}
```

### 2. Streaming de Datos Grandes

```typescript
// src/resources/streaming-resource.ts
import { Readable } from 'stream';

export class StreamingResourceManager extends ResourceManager {
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    if (resource.metadata?.streaming) {
      return this.streamLargeResource(resource);
    }
    
    return super.fetchResourceContent(resource);
  }
  
  private async streamLargeResource(resource: Resource): Promise<any> {
    const stream = this.createResourceStream(resource);
    const chunks: string[] = [];
    
    return new Promise((resolve, reject) => {
      stream.on('data', (chunk) => {
        chunks.push(chunk.toString());
      });
      
      stream.on('end', () => {
        resolve({
          contents: [{
            uri: resource.uri,
            mimeType: resource.mimeType,
            text: chunks.join(''),
          }],
        });
      });
      
      stream.on('error', reject);
    });
  }
  
  private createResourceStream(resource: Resource): Readable {
    // Implementación específica según el tipo de recurso
    throw new Error('Debe ser implementado por subclases');
  }
}
```

## Resource Templates

### Recursos Parametrizados

```typescript
// src/resources/template-resources.ts
export class TemplateResourceManager extends ResourceManager {
  constructor() {
    super();
    this.registerTemplates();
  }
  
  private registerTemplates(): void {
    // Template para búsquedas
    this.registerResource({
      uri: 'template://search/{query}',
      name: 'Plantilla de Búsqueda',
      description: 'Buscar contenido usando un parámetro de consulta',
      mimeType: 'application/json',
      metadata: {
        template: true,
        parameters: ['query'],
      },
    } as ResourceTemplate);
    
    // Template para fechas
    this.registerResource({
      uri: 'template://logs/{date}',
      name: 'Logs por Fecha',
      description: 'Obtener logs de una fecha específica',
      mimeType: 'text/plain',
      metadata: {
        template: true,
        parameters: ['date'],
      },
    } as ResourceTemplate);
  }
  
  resolveTemplate(templateUri: string, parameters: Record<string, string>): string {
    let resolvedUri = templateUri;
    
    for (const [key, value] of Object.entries(parameters)) {
      resolvedUri = resolvedUri.replace(`{${key}}`, encodeURIComponent(value));
    }
    
    return resolvedUri;
  }
  
  protected async fetchResourceContent(resource: Resource): Promise<any> {
    const uri = resource.uri;
    
    if (uri.startsWith('template://search/')) {
      const query = decodeURIComponent(uri.split('/').pop()!);
      return this.performSearch(query, resource);
    } else if (uri.startsWith('template://logs/')) {
      const date = decodeURIComponent(uri.split('/').pop()!);
      return this.getLogsByDate(date, resource);
    }
    
    throw new Error(`Template no soportado: ${uri}`);
  }
  
  private async performSearch(query: string, resource: Resource): Promise<any> {
    // Implementar lógica de búsqueda
    const results = {
      query,
      results: [
        { title: 'Resultado 1', content: 'Contenido del resultado 1' },
        { title: 'Resultado 2', content: 'Contenido del resultado 2' },
      ],
      total: 2,
    };
    
    return {
      contents: [{
        uri: resource.uri,
        mimeType: 'application/json',
        text: JSON.stringify(results, null, 2),
      }],
    };
  }
  
  private async getLogsByDate(date: string, resource: Resource): Promise<any> {
    // Implementar obtención de logs por fecha
    const logs = `[${date}] Server started\\n[${date}] Request processed\\n`;
    
    return {
      contents: [{
        uri: resource.uri,
        mimeType: 'text/plain',
        text: logs,
      }],
    };
  }
}
```

## Testing de Resources

```typescript
// tests/resources/file-resources.test.ts
import { FileResourceManager } from '../../src/resources/file-resources';
import fs from 'fs/promises';
import path from 'path';

describe('FileResourceManager', () => {
  let manager: FileResourceManager;
  let tempDir: string;
  
  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(__dirname, 'temp-'));
    manager = new FileResourceManager(tempDir, ['.txt', '.json']);
  });
  
  afterEach(async () => {
    await fs.rmdir(tempDir, { recursive: true });
  });
  
  test('escanea archivos correctamente', async () => {
    // Crear archivos de prueba
    await fs.writeFile(path.join(tempDir, 'test.txt'), 'Hello World');
    await fs.writeFile(path.join(tempDir, 'data.json'), '{"key": "value"}');
    await fs.writeFile(path.join(tempDir, 'ignore.log'), 'Should be ignored');
    
    await manager.scanDirectory();
    
    const { resources } = await manager.listResources();
    
    expect(resources).toHaveLength(2);
    expect(resources.find(r => r.name === 'test.txt')).toBeDefined();
    expect(resources.find(r => r.name === 'data.json')).toBeDefined();
    expect(resources.find(r => r.name === 'ignore.log')).toBeUndefined();
  });
  
  test('lee contenido de archivo', async () => {
    const content = 'Test content';
    const filePath = path.join(tempDir, 'test.txt');
    await fs.writeFile(filePath, content);
    
    await manager.scanDirectory();
    
    const result = await manager.readResource('file://test.txt');
    expect(result.contents[0].text).toBe(content);
  });
});
```

## Próximo Capítulo

En el Capítulo 7, exploraremos el sistema de Prompts:
- Prompts dinámicos
- Templating avanzado
- Prompts conversacionales
- Integración con herramientas y recursos
- Prompts contextuales

---

**Mejores Prácticas del Capítulo**:
- ✅ Usa URIs descriptivos y consistentes
- ✅ Implementa cache inteligente
- ✅ Valida permisos de acceso
- ✅ Maneja recursos grandes eficientemente
- ✅ Documenta el esquema de metadatos
- ✅ Monitorea el uso de recursos