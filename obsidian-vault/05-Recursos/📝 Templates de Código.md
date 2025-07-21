# 📝 Templates de Código

> [!info] **Biblioteca de Templates**
> Colección de templates reutilizables para acelerar el desarrollo de servidores MCP.

#templates #codigo #referencia #desarrollo

---

## 🏗️ Estructura Básica de Servidor

### Template: Servidor MCP Básico

```typescript
#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

// Crear servidor
const server = new Server(
  {
    name: 'mi-servidor-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: { subscribe: false, listChanged: false },
      prompts: {},
    },
  }
);

// Configurar manejadores
function setupHandlers() {
  // TODO: Implementar manejadores
}

// Función principal
async function main() {
  setupHandlers();
  
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('Servidor MCP iniciado');
}

// Manejo de señales
process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await server.close();
  process.exit(0);
});

// Iniciar servidor
main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
```

## 🛠️ Templates de Tools

### Template: Tool Simple

```typescript
import { z } from 'zod';

// Schema de validación
export const MiToolSchema = z.object({
  parametro1: z.string(),
  parametro2: z.number().optional(),
});

export type MiToolParams = z.infer<typeof MiToolSchema>;

// Implementación
export class MiTool {
  static async execute(params: MiToolParams): Promise<any> {
    try {
      // Lógica de la herramienta
      const resultado = await this.processData(params);
      
      return {
        success: true,
        data: resultado,
      };
    } catch (error) {
      throw new Error(`Error en MiTool: ${error.message}`);
    }
  }
  
  private static async processData(params: MiToolParams): Promise<any> {
    // Implementar lógica específica
    return params;
  }
}

// Definición de la tool
export const miToolDefinition = {
  name: 'mi_tool',
  description: 'Descripción de lo que hace la herramienta',
  inputSchema: {
    type: 'object',
    properties: {
      parametro1: {
        type: 'string',
        description: 'Descripción del parámetro 1',
      },
      parametro2: {
        type: 'number',
        description: 'Descripción del parámetro 2 (opcional)',
      },
    },
    required: ['parametro1'],
  },
};
```

### Template: Tool Asíncrona con Cache

```typescript
import { z } from 'zod';

export const AsyncToolSchema = z.object({
  query: z.string(),
  useCache: z.boolean().default(true),
});

export class AsyncTool {
  private static cache = new Map<string, { data: any; expires: number }>();
  private static CACHE_TTL = 300000; // 5 minutos
  
  static async execute(params: z.infer<typeof AsyncToolSchema>): Promise<any> {
    const { query, useCache } = params;
    const cacheKey = `async_tool_${query}`;
    
    // Verificar cache
    if (useCache && this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      if (Date.now() < cached.expires) {
        return {
          source: 'cache',
          data: cached.data,
        };
      }
    }
    
    // Ejecutar operación asíncrona
    const result = await this.performAsyncOperation(query);
    
    // Guardar en cache
    if (useCache) {
      this.cache.set(cacheKey, {
        data: result,
        expires: Date.now() + this.CACHE_TTL,
      });
    }
    
    return {
      source: 'fresh',
      data: result,
    };
  }
  
  private static async performAsyncOperation(query: string): Promise<any> {
    // Simular operación asíncrona
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { query, result: `Processed: ${query}` };
  }
}
```

### Template: Tool con Validación Avanzada

```typescript
import { z } from 'zod';

// Validaciones personalizadas
const FilePathSchema = z.string()
  .refine(path => !path.includes('..'), 'Path traversal no permitido')
  .refine(path => !path.startsWith('/'), 'Paths absolutos no permitidos');

export const FileToolSchema = z.object({
  operation: z.enum(['read', 'write', 'delete']),
  path: FilePathSchema,
  content: z.string().optional(),
});

export class FileOperationTool {
  private static ALLOWED_EXTENSIONS = ['.txt', '.md', '.json'];
  private static MAX_FILE_SIZE = 1024 * 1024; // 1MB
  
  static async execute(params: z.infer<typeof FileToolSchema>): Promise<any> {
    // Validaciones adicionales
    this.validatePath(params.path);
    
    switch (params.operation) {
      case 'read':
        return await this.readFile(params.path);
      case 'write':
        if (!params.content) {
          throw new Error('Content requerido para operación write');
        }
        return await this.writeFile(params.path, params.content);
      case 'delete':
        return await this.deleteFile(params.path);
      default:
        throw new Error(`Operación no soportada: ${params.operation}`);
    }
  }
  
  private static validatePath(filePath: string): void {
    const ext = path.extname(filePath);
    if (!this.ALLOWED_EXTENSIONS.includes(ext)) {
      throw new Error(`Extensión no permitida: ${ext}`);
    }
  }
  
  private static async readFile(filePath: string): Promise<any> {
    // Implementar lectura de archivo
    return { content: 'File content', size: 123 };
  }
  
  private static async writeFile(filePath: string, content: string): Promise<any> {
    if (Buffer.byteLength(content, 'utf8') > this.MAX_FILE_SIZE) {
      throw new Error('Archivo demasiado grande');
    }
    // Implementar escritura de archivo
    return { success: true, path: filePath };
  }
  
  private static async deleteFile(filePath: string): Promise<any> {
    // Implementar eliminación de archivo
    return { success: true, path: filePath };
  }
}
```

## 📁 Templates de Resources

### Template: Resource Estático

```typescript
interface StaticResourceData {
  id: string;
  name: string;
  value: any;
}

export class StaticResourceManager {
  private static resources: Map<string, StaticResourceData> = new Map();
  
  static registerResource(uri: string, data: StaticResourceData): void {
    this.resources.set(uri, data);
  }
  
  static async listResources(): Promise<any> {
    const resources = Array.from(this.resources.entries()).map(([uri, data]) => ({
      uri,
      name: data.name,
      description: `Static resource: ${data.name}`,
      mimeType: 'application/json',
    }));
    
    return { resources };
  }
  
  static async readResource(uri: string): Promise<any> {
    const resource = this.resources.get(uri);
    if (!resource) {
      throw new Error(`Resource not found: ${uri}`);
    }
    
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(resource.value, null, 2),
      }],
    };
  }
}

// Uso
StaticResourceManager.registerResource('app://config', {
  id: 'config',
  name: 'Configuration',
  value: {
    apiUrl: 'https://api.example.com',
    timeout: 30000,
    retries: 3,
  },
});
```

### Template: Resource Dinámico

```typescript
export class DynamicResourceManager {
  private resourceProviders = new Map<string, () => Promise<any>>();
  
  registerProvider(uri: string, provider: () => Promise<any>): void {
    this.resourceProviders.set(uri, provider);
  }
  
  async listResources(): Promise<any> {
    const resources = Array.from(this.resourceProviders.keys()).map(uri => ({
      uri,
      name: this.getResourceName(uri),
      description: `Dynamic resource at ${uri}`,
      mimeType: 'application/json',
    }));
    
    return { resources };
  }
  
  async readResource(uri: string): Promise<any> {
    const provider = this.resourceProviders.get(uri);
    if (!provider) {
      throw new Error(`Resource not found: ${uri}`);
    }
    
    try {
      const data = await provider();
      
      return {
        contents: [{
          uri,
          mimeType: 'application/json',
          text: JSON.stringify(data, null, 2),
        }],
      };
    } catch (error) {
      throw new Error(`Error reading resource ${uri}: ${error.message}`);
    }
  }
  
  private getResourceName(uri: string): string {
    return uri.split('://')[1] || uri;
  }
}

// Uso
const resourceManager = new DynamicResourceManager();

resourceManager.registerProvider('system://status', async () => {
  return {
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
  };
});

resourceManager.registerProvider('api://users', async () => {
  // Simular llamada a API
  const response = await fetch('https://api.example.com/users');
  return await response.json();
});
```

## 💬 Templates de Prompts

### Template: Prompt Simple

```typescript
export const simplePrompts = [
  {
    name: 'help_user',
    description: 'Ayuda al usuario con una tarea específica',
    arguments: [
      {
        name: 'task',
        description: 'Descripción de la tarea',
        required: true,
      },
      {
        name: 'context',
        description: 'Contexto adicional',
        required: false,
      },
    ],
  },
];

export function generateHelpPrompt(args: any): any {
  const { task, context } = args;
  
  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: `Ayúdame con la siguiente tarea: ${task}
          
          ${context ? `Contexto adicional: ${context}` : ''}
          
          Por favor proporciona una guía paso a paso y usa las herramientas disponibles si es necesario.`,
        },
      },
    ],
  };
}
```

### Template: Prompt con Templates

```typescript
export class PromptTemplateEngine {
  private templates = new Map<string, string>();
  
  registerTemplate(name: string, template: string): void {
    this.templates.set(name, template);
  }
  
  render(templateName: string, variables: Record<string, any>): string {
    const template = this.templates.get(templateName);
    if (!template) {
      throw new Error(`Template not found: ${templateName}`);
    }
    
    return template.replace(/\{\{(\w+)\}\}/g, (match, varName) => {
      return variables[varName] || match;
    });
  }
}

// Uso
const templateEngine = new PromptTemplateEngine();

templateEngine.registerTemplate('code_review', `
Revisa el siguiente código {{language}}:

\`\`\`{{language}}
{{code}}
\`\`\`

Proporciona feedback sobre:
1. Calidad del código
2. Mejores prácticas
3. Posibles bugs
4. Sugerencias de mejora

{{#if focus}}
Enfócate especialmente en: {{focus}}
{{/if}}
`);

export function generateCodeReviewPrompt(args: any): any {
  const { code, language, focus } = args;
  
  const content = templateEngine.render('code_review', {
    code,
    language,
    focus,
  });
  
  return {
    messages: [
      {
        role: 'user',
        content: {
          type: 'text',
          text: content,
        },
      },
    ],
  };
}
```

## ⚠️ Templates de Manejo de Errores

### Template: Error Handler Centralizado

```typescript
export enum MCPErrorCode {
  INVALID_PARAMS = -32602,
  TOOL_ERROR = -32003,
  RESOURCE_NOT_FOUND = -32001,
  INTERNAL_ERROR = -32603,
}

export interface MCPError {
  code: number;
  message: string;
  data?: any;
}

export class ErrorHandler {
  static handleToolError(error: unknown, toolName: string): MCPError {
    if (error instanceof z.ZodError) {
      return {
        code: MCPErrorCode.INVALID_PARAMS,
        message: `Parámetros inválidos para ${toolName}`,
        data: {
          validationErrors: error.errors,
          toolName,
        },
      };
    }
    
    if (error instanceof Error) {
      return {
        code: MCPErrorCode.TOOL_ERROR,
        message: `Error ejecutando ${toolName}: ${error.message}`,
        data: {
          toolName,
          originalError: error.message,
          stack: error.stack,
        },
      };
    }
    
    return {
      code: MCPErrorCode.INTERNAL_ERROR,
      message: 'Error interno desconocido',
      data: { toolName, error: String(error) },
    };
  }
  
  static handleResourceError(error: unknown, uri: string): MCPError {
    if (error instanceof Error && error.message.includes('not found')) {
      return {
        code: MCPErrorCode.RESOURCE_NOT_FOUND,
        message: `Recurso no encontrado: ${uri}`,
        data: { uri },
      };
    }
    
    return {
      code: MCPErrorCode.INTERNAL_ERROR,
      message: `Error accediendo al recurso ${uri}: ${error}`,
      data: { uri, error: String(error) },
    };
  }
}

// Wrapper para herramientas
export function withErrorHandling<T extends any[], R>(
  toolName: string,
  fn: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await fn(...args);
    } catch (error) {
      const mcpError = ErrorHandler.handleToolError(error, toolName);
      throw mcpError;
    }
  };
}
```

## 🧪 Templates de Testing

### Template: Test de Tool

```typescript
import { describe, test, expect, beforeEach, afterEach } from '@jest/globals';
import { MiTool, MiToolSchema } from '../src/tools/mi-tool.js';

describe('MiTool', () => {
  beforeEach(() => {
    // Setup antes de cada test
  });
  
  afterEach(() => {
    // Cleanup después de cada test
  });
  
  test('ejecuta correctamente con parámetros válidos', async () => {
    const params = {
      parametro1: 'test',
      parametro2: 42,
    };
    
    const result = await MiTool.execute(params);
    
    expect(result.success).toBe(true);
    expect(result.data).toBeDefined();
  });
  
  test('valida parámetros de entrada', () => {
    expect(() => {
      MiToolSchema.parse({
        parametro1: 123, // Debería ser string
      });
    }).toThrow();
  });
  
  test('maneja errores gracefully', async () => {
    const params = {
      parametro1: '', // Valor que causa error
    };
    
    await expect(MiTool.execute(params)).rejects.toThrow();
  });
  
  test('ejecuta con parámetros opcionales', async () => {
    const params = {
      parametro1: 'test',
      // parametro2 omitido
    };
    
    const result = await MiTool.execute(params);
    expect(result.success).toBe(true);
  });
});
```

### Template: Test de Integración

```typescript
import { spawn, ChildProcess } from 'child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

describe('Integración MCP Server', () => {
  let serverProcess: ChildProcess;
  let client: Client;
  let transport: StdioClientTransport;
  
  beforeAll(async () => {
    // Iniciar servidor
    serverProcess = spawn('node', ['./dist/index.js'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    
    // Configurar cliente
    transport = new StdioClientTransport({
      command: 'node',
      args: ['./dist/index.js'],
    });
    
    client = new Client({
      name: 'test-client',
      version: '1.0.0',
    }, {
      capabilities: {},
    });
    
    await client.connect(transport);
  }, 30000);
  
  afterAll(async () => {
    await client?.close();
    serverProcess?.kill();
  });
  
  test('conecta exitosamente', async () => {
    expect(client).toBeDefined();
  });
  
  test('lista herramientas', async () => {
    const result = await client.listTools();
    expect(result.tools).toBeDefined();
    expect(Array.isArray(result.tools)).toBe(true);
  });
  
  test('ejecuta herramienta', async () => {
    const tools = await client.listTools();
    
    if (tools.tools.length > 0) {
      const firstTool = tools.tools[0];
      const testParams = createTestParams(firstTool);
      
      const result = await client.callTool(firstTool.name, testParams);
      expect(result).toBeDefined();
    }
  });
  
  function createTestParams(tool: any): any {
    // Crear parámetros de prueba basados en el schema
    const schema = tool.inputSchema;
    const params: any = {};
    
    if (schema.properties) {
      for (const [key, prop] of Object.entries(schema.properties as any)) {
        if (schema.required?.includes(key)) {
          switch (prop.type) {
            case 'string':
              params[key] = 'test';
              break;
            case 'number':
              params[key] = 42;
              break;
            case 'boolean':
              params[key] = true;
              break;
          }
        }
      }
    }
    
    return params;
  }
});
```

## 📦 Templates de Configuración

### Template: package.json

```json
{
  "name": "mi-servidor-mcp",
  "version": "1.0.0",
  "description": "Descripción del servidor MCP",
  "type": "module",
  "main": "dist/index.js",
  "bin": {
    "mi-servidor": "dist/index.js"
  },
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "lint": "eslint src/**/*.ts",
    "lint:fix": "eslint src/**/*.ts --fix",
    "format": "prettier --write src/**/*.ts",
    "clean": "rm -rf dist",
    "prepare": "npm run build"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@typescript-eslint/eslint-plugin": "^6.0.0",
    "@typescript-eslint/parser": "^6.0.0",
    "eslint": "^8.0.0",
    "jest": "^29.0.0",
    "prettier": "^3.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  },
  "files": [
    "dist/**/*",
    "README.md"
  ],
  "keywords": ["mcp", "server", "ai", "tools"],
  "author": "Tu Nombre",
  "license": "MIT"
}
```

### Template: tsconfig.json

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "lib": ["ES2022"],
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": true,
    "noUncheckedIndexedAccess": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### Template: jest.config.js

```javascript
export default {
  preset: 'ts-jest/presets/default-esm',
  testEnvironment: 'node',
  extensionsToTreatAsEsm: ['.ts'],
  globals: {
    'ts-jest': {
      useESM: true,
    },
  },
  moduleNameMapping: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
  },
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: ['**/__tests__/**/*.ts', '**/?(*.)+(spec|test).ts'],
  transform: {
    '^.+\\.ts$': 'ts-jest',
  },
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};
```

---

## 🎯 Cómo Usar los Templates

### 1. Copia el Template Base
Comienza con el template de servidor básico y customiza según tus necesidades.

### 2. Adapta los Schemas
Modifica los schemas de Zod para que coincidan con tus parámetros específicos.

### 3. Implementa la Lógica
Reemplaza los comentarios TODO con tu lógica de negocio específica.

### 4. Agrega Tests
Usa los templates de testing como base para tus pruebas.

### 5. Configura el Proyecto
Ajusta los archivos de configuración según tus dependencias y necesidades.

---

**Tags relacionados:** #templates #codigo #boilerplate #desarrollo #mcp-server