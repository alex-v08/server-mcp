# Capítulo 5: Implementando Tools Avanzadas

## Herramientas Complejas

### 1. Herramienta de Gestión de Archivos

```typescript
// src/tools/file-manager.ts
import fs from 'fs/promises';
import path from 'path';
import { z } from 'zod';

export const FileOperationSchema = z.object({
  operation: z.enum(['read', 'write', 'list', 'delete', 'copy', 'move']),
  path: z.string(),
  content: z.string().optional(),
  destination: z.string().optional(),
  encoding: z.enum(['utf8', 'base64']).default('utf8'),
});

export class FileManager {
  private static allowedPaths = ['/tmp', './data', './uploads'];
  
  static isPathAllowed(filePath: string): boolean {
    const normalizedPath = path.resolve(filePath);
    return this.allowedPaths.some(allowed => 
      normalizedPath.startsWith(path.resolve(allowed))
    );
  }
  
  static async executeOperation(input: z.infer<typeof FileOperationSchema>) {
    const { operation, path: filePath, content, destination, encoding } = input;
    
    if (!this.isPathAllowed(filePath)) {
      throw new Error('Acceso no permitido a esta ruta');
    }
    
    switch (operation) {
      case 'read':
        return await this.readFile(filePath, encoding);
      case 'write':
        if (!content) throw new Error('Content requerido para escritura');
        return await this.writeFile(filePath, content, encoding);
      case 'list':
        return await this.listDirectory(filePath);
      case 'delete':
        return await this.deleteFile(filePath);
      case 'copy':
        if (!destination) throw new Error('Destination requerido para copia');
        return await this.copyFile(filePath, destination);
      case 'move':
        if (!destination) throw new Error('Destination requerido para mover');
        return await this.moveFile(filePath, destination);
    }
  }
  
  private static async readFile(filePath: string, encoding: 'utf8' | 'base64') {
    const content = await fs.readFile(filePath, encoding);
    const stats = await fs.stat(filePath);
    
    return {
      content,
      size: stats.size,
      modified: stats.mtime.toISOString(),
      encoding,
    };
  }
  
  private static async writeFile(filePath: string, content: string, encoding: 'utf8' | 'base64') {
    await fs.writeFile(filePath, content, encoding);
    const stats = await fs.stat(filePath);
    
    return {
      message: `Archivo escrito exitosamente`,
      size: stats.size,
      path: filePath,
    };
  }
  
  private static async listDirectory(dirPath: string) {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    
    const files = await Promise.all(
      entries.map(async (entry) => {
        const fullPath = path.join(dirPath, entry.name);
        const stats = await fs.stat(fullPath);
        
        return {
          name: entry.name,
          type: entry.isDirectory() ? 'directory' : 'file',
          size: stats.size,
          modified: stats.mtime.toISOString(),
          permissions: stats.mode.toString(8),
        };
      })
    );
    
    return { files, total: files.length };
  }
}
```

### 2. Herramienta HTTP Client

```typescript
// src/tools/http-client.ts
import { z } from 'zod';

export const HttpRequestSchema = z.object({
  method: z.enum(['GET', 'POST', 'PUT', 'DELETE', 'PATCH']),
  url: z.string().url(),
  headers: z.record(z.string()).optional(),
  body: z.any().optional(),
  timeout: z.number().default(30000),
  followRedirects: z.boolean().default(true),
});

export class HttpClient {
  private static allowedDomains = [
    'api.github.com',
    'jsonplaceholder.typicode.com',
    'httpbin.org',
  ];
  
  static isDomainAllowed(url: string): boolean {
    try {
      const domain = new URL(url).hostname;
      return this.allowedDomains.some(allowed => 
        domain === allowed || domain.endsWith(`.${allowed}`)
      );
    } catch {
      return false;
    }
  }
  
  static async makeRequest(input: z.infer<typeof HttpRequestSchema>) {
    const { method, url, headers, body, timeout, followRedirects } = input;
    
    if (!this.isDomainAllowed(url)) {
      throw new Error('Dominio no permitido');
    }
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);
    
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'User-Agent': 'MCP-Server/1.0',
          ...headers,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: controller.signal,
        redirect: followRedirects ? 'follow' : 'manual',
      });
      
      clearTimeout(timeoutId);
      
      const responseData = {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        url: response.url,
      };
      
      // Intentar parsear como JSON, sino devolver como texto
      try {
        const jsonData = await response.json();
        return { ...responseData, body: jsonData, type: 'json' };
      } catch {
        const textData = await response.text();
        return { ...responseData, body: textData, type: 'text' };
      }
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }
}
```

### 3. Herramienta de Base de Datos SQLite

```typescript
// src/tools/sqlite-manager.ts
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import { z } from 'zod';

export const SqlQuerySchema = z.object({
  query: z.string(),
  params: z.array(z.any()).optional(),
  database: z.string().default('./data.db'),
});

export class SqliteManager {
  private static connections = new Map<string, Database>();
  
  static async getConnection(dbPath: string): Promise<Database> {
    if (!this.connections.has(dbPath)) {
      const db = await open({
        filename: dbPath,
        driver: sqlite3.Database,
      });
      this.connections.set(dbPath, db);
    }
    return this.connections.get(dbPath)!;
  }
  
  static async executeQuery(input: z.infer<typeof SqlQuerySchema>) {
    const { query, params = [], database } = input;
    
    // Validar que la query sea segura
    if (!this.isQuerySafe(query)) {
      throw new Error('Query no permitida por razones de seguridad');
    }
    
    const db = await this.getConnection(database);
    
    try {
      if (query.trim().toUpperCase().startsWith('SELECT')) {
        const rows = await db.all(query, params);
        return {
          type: 'select',
          rows,
          count: rows.length,
        };
      } else {
        const result = await db.run(query, params);
        return {
          type: 'mutation',
          changes: result.changes,
          lastID: result.lastID,
        };
      }
    } catch (error) {
      throw new Error(`Error en la query: ${error.message}`);
    }
  }
  
  private static isQuerySafe(query: string): boolean {
    const normalizedQuery = query.toLowerCase().trim();
    
    // Permitir solo operaciones seguras
    const allowedOperations = [
      'select', 'insert', 'update', 'delete',
      'create table', 'drop table', 'alter table',
    ];
    
    const startsWithAllowed = allowedOperations.some(op => 
      normalizedQuery.startsWith(op)
    );
    
    // Bloquear operaciones peligrosas
    const dangerousPatterns = [
      'pragma',
      'attach',
      'detach',
      'vacuum',
      'analyze',
    ];
    
    const hasDangerousPattern = dangerousPatterns.some(pattern => 
      normalizedQuery.includes(pattern)
    );
    
    return startsWithAllowed && !hasDangerousPattern;
  }
}
```

## Herramientas con Estado

### Sistema de Cache

```typescript
// src/utils/cache.ts
export class Cache<T> {
  private store = new Map<string, { value: T; expires: number }>();
  
  set(key: string, value: T, ttlMs: number = 300000): void {
    this.store.set(key, {
      value,
      expires: Date.now() + ttlMs,
    });
  }
  
  get(key: string): T | undefined {
    const entry = this.store.get(key);
    if (!entry) return undefined;
    
    if (Date.now() > entry.expires) {
      this.store.delete(key);
      return undefined;
    }
    
    return entry.value;
  }
  
  clear(): void {
    this.store.clear();
  }
  
  size(): number {
    return this.store.size;
  }
}
```

### Herramienta con Sesión

```typescript
// src/tools/session-manager.ts
export class SessionManager {
  private static sessions = new Map<string, any>();
  
  static createSession(sessionId: string, data: any): string {
    this.sessions.set(sessionId, {
      ...data,
      createdAt: new Date().toISOString(),
      lastAccessed: new Date().toISOString(),
    });
    return sessionId;
  }
  
  static getSession(sessionId: string): any {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastAccessed = new Date().toISOString();
    }
    return session;
  }
  
  static updateSession(sessionId: string, data: any): boolean {
    const session = this.sessions.get(sessionId);
    if (!session) return false;
    
    this.sessions.set(sessionId, {
      ...session,
      ...data,
      lastAccessed: new Date().toISOString(),
    });
    return true;
  }
  
  static deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }
}
```

## Validación y Seguridad

### Validador de Esquemas Avanzado

```typescript
// src/utils/validation.ts
import { z } from 'zod';

export class AdvancedValidator {
  static createFilePathSchema(allowedExtensions?: string[]) {
    return z.string()
      .refine(path => !path.includes('..'), 'No se permiten rutas relativas hacia arriba')
      .refine(path => !path.startsWith('/'), 'No se permiten rutas absolutas')
      .refine(path => {
        if (!allowedExtensions) return true;
        const ext = path.split('.').pop()?.toLowerCase();
        return ext && allowedExtensions.includes(ext);
      }, 'Extensión de archivo no permitida');
  }
  
  static createUrlSchema(allowedDomains?: string[]) {
    return z.string()
      .url('URL inválida')
      .refine(url => {
        if (!allowedDomains) return true;
        try {
          const domain = new URL(url).hostname;
          return allowedDomains.some(allowed => 
            domain === allowed || domain.endsWith(`.${allowed}`)
          );
        } catch {
          return false;
        }
      }, 'Dominio no permitido');
  }
  
  static sanitizeInput(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remover caracteres HTML
      .replace(/javascript:/gi, '') // Remover JavaScript URLs
      .trim();
  }
}
```

### Rate Limiting

```typescript
// src/utils/rate-limiter.ts
export class RateLimiter {
  private requests = new Map<string, number[]>();
  
  constructor(
    private maxRequests: number = 100,
    private windowMs: number = 60000 // 1 minuto
  ) {}
  
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    
    // Filtrar requests dentro de la ventana de tiempo
    const recentRequests = requests.filter(time => now - time < this.windowMs);
    
    if (recentRequests.length >= this.maxRequests) {
      return false;
    }
    
    // Agregar request actual
    recentRequests.push(now);
    this.requests.set(identifier, recentRequests);
    
    return true;
  }
  
  getRemainingRequests(identifier: string): number {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    const recentRequests = requests.filter(time => now - time < this.windowMs);
    
    return Math.max(0, this.maxRequests - recentRequests.length);
  }
}
```

## Herramientas Asíncronas y Streams

### Procesamiento de Archivos Grandes

```typescript
// src/tools/stream-processor.ts
import { createReadStream, createWriteStream } from 'fs';
import { Transform } from 'stream';
import { pipeline } from 'stream/promises';

export class StreamProcessor {
  static async processLargeFile(
    inputPath: string,
    outputPath: string,
    transformer: (chunk: string) => string
  ) {
    const transformStream = new Transform({
      transform(chunk, encoding, callback) {
        try {
          const processed = transformer(chunk.toString());
          callback(null, processed);
        } catch (error) {
          callback(error);
        }
      }
    });
    
    await pipeline(
      createReadStream(inputPath),
      transformStream,
      createWriteStream(outputPath)
    );
    
    return { message: 'Archivo procesado exitosamente', outputPath };
  }
  
  static async countLines(filePath: string): Promise<number> {
    return new Promise((resolve, reject) => {
      let lineCount = 0;
      const stream = createReadStream(filePath);
      
      stream.on('data', (chunk) => {
        lineCount += chunk.toString().split('\n').length - 1;
      });
      
      stream.on('end', () => resolve(lineCount));
      stream.on('error', reject);
    });
  }
}
```

## Testing de Herramientas Complejas

### Mocks y Stubs

```typescript
// tests/tools/http-client.test.ts
import { HttpClient } from '../../src/tools/http-client';

// Mock global fetch
global.fetch = jest.fn();

describe('HttpClient', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });
  
  test('realiza request GET exitoso', async () => {
    const mockResponse = {
      status: 200,
      statusText: 'OK',
      headers: new Headers(),
      url: 'https://api.github.com/users/octocat',
      json: async () => ({ name: 'octocat' }),
    };
    
    (fetch as jest.Mock).mockResolvedValueOnce(mockResponse);
    
    const result = await HttpClient.makeRequest({
      method: 'GET',
      url: 'https://api.github.com/users/octocat',
    });
    
    expect(result.status).toBe(200);
    expect(result.body).toEqual({ name: 'octocat' });
  });
  
  test('rechaza dominios no permitidos', async () => {
    await expect(
      HttpClient.makeRequest({
        method: 'GET',
        url: 'https://malicious-site.com/api',
      })
    ).rejects.toThrow('Dominio no permitido');
  });
});
```

## Documentación de Herramientas

### Schema de Documentación

```typescript
// src/tools/documentation.ts
export interface ToolDocumentation {
  name: string;
  description: string;
  category: string;
  examples: Array<{
    description: string;
    input: any;
    expectedOutput: string;
  }>;
  security: {
    permissions: string[];
    restrictions: string[];
  };
  performance: {
    averageExecutionTime: string;
    memoryUsage: string;
    rateLimits: string;
  };
}

export const toolsDocumentation: ToolDocumentation[] = [
  {
    name: 'file_manager',
    description: 'Gestiona operaciones de archivos de forma segura',
    category: 'filesystem',
    examples: [
      {
        description: 'Leer un archivo de texto',
        input: { operation: 'read', path: './data/example.txt' },
        expectedOutput: 'Contenido del archivo con metadata',
      },
    ],
    security: {
      permissions: ['read', 'write'],
      restrictions: ['Solo rutas permitidas', 'Sin acceso a archivos del sistema'],
    },
    performance: {
      averageExecutionTime: '50ms',
      memoryUsage: 'Bajo',
      rateLimits: '100 operaciones/minuto',
    },
  },
];
```

## Ejercicios Prácticos

1. **Herramienta de Imagen**: Crea una herramienta que redimensione imágenes
2. **API Wrapper**: Implementa un wrapper para una API específica (weather, news)
3. **Data Transformer**: Herramienta que convierta entre formatos (CSV to JSON, etc.)
4. **Scheduler**: Sistema para programar tareas
5. **Validation Tool**: Herramienta que valide diferentes tipos de datos

## Próximo Capítulo

En el Capítulo 6, exploraremos el sistema de Resources en profundidad:
- Recursos dinámicos
- Subscripciones a cambios
- Streaming de datos
- Cache y optimización
- Recursos virtuales

---

**Mejores Prácticas del Capítulo**:
- ✅ Siempre valida entradas
- ✅ Implementa rate limiting
- ✅ Usa cache cuando sea apropiado
- ✅ Maneja errores gracefully
- ✅ Documenta las herramientas
- ✅ Escribe tests comprehensivos