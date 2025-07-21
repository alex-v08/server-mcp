# Capítulo 4: Tu Primer Servidor MCP

## Objetivo del Capítulo

Crear un servidor MCP funcional que implemente:
- Inicialización correcta
- Una herramienta simple (calculadora)
- Un recurso básico (información del sistema)
- Un prompt predefinido

## Estructura Básica del Servidor

### 1. Punto de Entrada (src/index.ts)

```typescript
#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { handleToolCall } from './handlers/tools.js';
import { handleResourcesList, handleResourceRead } from './handlers/resources.js';
import { handlePromptsList, handlePromptGet } from './handlers/prompts.js';

// Crear el servidor
const server = new Server(
  {
    name: 'mi-primer-servidor-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: { subscribe: false },
      prompts: {},
    },
  }
);

// Configurar manejadores
setupHandlers();

// Iniciar el servidor
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  
  console.error('Servidor MCP iniciado correctamente');
}

function setupHandlers() {
  // Herramientas
  server.setRequestHandler(ListToolsRequestSchema, handleToolsList);
  server.setRequestHandler(CallToolRequestSchema, handleToolCall);
  
  // Recursos
  server.setRequestHandler('resources/list', handleResourcesList);
  server.setRequestHandler('resources/read', handleResourceRead);
  
  // Prompts
  server.setRequestHandler('prompts/list', handlePromptsList);
  server.setRequestHandler('prompts/get', handlePromptGet);
}

// Manejar errores y señales
process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await server.close();
  process.exit(0);
});

// Iniciar
main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});
```

### 2. Definición de Herramientas (src/tools/calculator.ts)

```typescript
import { z } from 'zod';

// Esquema de entrada para la calculadora
export const CalculatorSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  a: z.number(),
  b: z.number(),
});

export type CalculatorInput = z.infer<typeof CalculatorSchema>;

// Implementación de la calculadora
export class Calculator {
  static calculate(input: CalculatorInput): number {
    const { operation, a, b } = input;
    
    switch (operation) {
      case 'add':
        return a + b;
      case 'subtract':
        return a - b;
      case 'multiply':
        return a * b;
      case 'divide':
        if (b === 0) {
          throw new Error('División por cero no permitida');
        }
        return a / b;
      default:
        throw new Error(`Operación no soportada: ${operation}`);
    }
  }
}

// Definición de la herramienta
export const calculatorTool = {
  name: 'calculate',
  description: 'Realiza operaciones matemáticas básicas',
  inputSchema: {
    type: 'object',
    properties: {
      operation: {
        type: 'string',
        enum: ['add', 'subtract', 'multiply', 'divide'],
        description: 'La operación a realizar',
      },
      a: {
        type: 'number',
        description: 'Primer número',
      },
      b: {
        type: 'number',
        description: 'Segundo número',
      },
    },
    required: ['operation', 'a', 'b'],
  },
};
```

### 3. Manejador de Herramientas (src/handlers/tools.ts)

```typescript
import { CallToolRequest, ListToolsRequest, Tool } from '@modelcontextprotocol/sdk/types.js';
import { Calculator, CalculatorSchema, calculatorTool } from '../tools/calculator.js';

// Lista de herramientas disponibles
const AVAILABLE_TOOLS: Tool[] = [calculatorTool];

export async function handleToolsList(request: ListToolsRequest) {
  return {
    tools: AVAILABLE_TOOLS,
  };
}

export async function handleToolCall(request: CallToolRequest) {
  const { name, arguments: args } = request.params;
  
  try {
    switch (name) {
      case 'calculate': {
        // Validar entrada
        const input = CalculatorSchema.parse(args);
        
        // Ejecutar cálculo
        const result = Calculator.calculate(input);
        
        return {
          content: [
            {
              type: 'text',
              text: `Resultado: ${result}`,
            },
          ],
        };
      }
      
      default:
        throw new Error(`Herramienta no encontrada: ${name}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      return {
        content: [
          {
            type: 'text',
            text: `Error: ${error.message}`,
          },
        ],
        isError: true,
      };
    }
    throw error;
  }
}
```

### 4. Implementación de Recursos (src/handlers/resources.ts)

```typescript
import { Resource } from '@modelcontextprotocol/sdk/types.js';
import os from 'os';

// Recursos disponibles
const SYSTEM_INFO_URI = 'system://info';

export async function handleResourcesList() {
  const resources: Resource[] = [
    {
      uri: SYSTEM_INFO_URI,
      name: 'Información del Sistema',
      description: 'Información básica sobre el sistema operativo y hardware',
      mimeType: 'application/json',
    },
  ];
  
  return { resources };
}

export async function handleResourceRead(request: any) {
  const { uri } = request.params;
  
  switch (uri) {
    case SYSTEM_INFO_URI: {
      const systemInfo = {
        platform: os.platform(),
        arch: os.arch(),
        cpus: os.cpus().length,
        totalMemory: `${Math.round(os.totalmem() / 1024 / 1024 / 1024)}GB`,
        freeMemory: `${Math.round(os.freemem() / 1024 / 1024 / 1024)}GB`,
        uptime: `${Math.round(os.uptime() / 3600)} horas`,
        nodeVersion: process.version,
        currentDirectory: process.cwd(),
      };
      
      return {
        contents: [
          {
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(systemInfo, null, 2),
          },
        ],
      };
    }
    
    default:
      throw new Error(`Recurso no encontrado: ${uri}`);
  }
}
```

### 5. Sistema de Prompts (src/handlers/prompts.ts)

```typescript
import { Prompt } from '@modelcontextprotocol/sdk/types.js';

// Prompts predefinidos
const PROMPTS: Prompt[] = [
  {
    name: 'debug_info',
    description: 'Genera un informe de debugging',
    arguments: [
      {
        name: 'includeSystemInfo',
        description: 'Incluir información del sistema',
        required: false,
      },
    ],
  },
  {
    name: 'math_helper',
    description: 'Asistente para resolver problemas matemáticos',
    arguments: [
      {
        name: 'problem',
        description: 'Descripción del problema matemático',
        required: true,
      },
    ],
  },
];

export async function handlePromptsList() {
  return { prompts: PROMPTS };
}

export async function handlePromptGet(request: any) {
  const { name, arguments: args } = request.params;
  
  switch (name) {
    case 'debug_info': {
      const includeSystem = args?.includeSystemInfo ?? true;
      
      let messages = [
        {
          role: 'user',
          content: {
            type: 'text',
            text: 'Genera un informe de debugging detallado.',
          },
        },
      ];
      
      if (includeSystem) {
        messages.push({
          role: 'assistant',
          content: {
            type: 'text',
            text: 'Para generar el informe, primero obtendré la información del sistema.',
          },
        });
        messages.push({
          role: 'user',
          content: {
            type: 'resource',
            resource: {
              uri: 'system://info',
            },
          },
        });
      }
      
      return { messages };
    }
    
    case 'math_helper': {
      const problem = args?.problem || 'resolver una ecuación';
      
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Ayúdame a ${problem}. Usa la herramienta de cálculo cuando sea necesario.`,
            },
          },
        ],
      };
    }
    
    default:
      throw new Error(`Prompt no encontrado: ${name}`);
  }
}
```

## Configuración del Servidor

### 1. Package.json para el Servidor

```json
{
  "name": "mi-primer-servidor-mcp",
  "version": "1.0.0",
  "description": "Mi primer servidor MCP con herramientas, recursos y prompts",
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
    "prepare": "npm run build"
  },
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0",
    "zod": "^3.22.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "jest": "^29.0.0",
    "tsx": "^4.0.0",
    "typescript": "^5.0.0"
  },
  "files": [
    "dist/**/*"
  ]
}
```

### 2. Configuración para Claude Desktop

```json
// ~/Library/Application Support/Claude/claude_desktop_config.json (macOS)
// %APPDATA%\Claude\claude_desktop_config.json (Windows)
{
  "mcpServers": {
    "mi-servidor": {
      "command": "node",
      "args": ["/path/to/mi-servidor/dist/index.js"],
      "env": {
        "NODE_ENV": "production"
      }
    }
  }
}
```

## Testing del Servidor

### 1. Test Unitario de la Calculadora

```typescript
// tests/calculator.test.ts
import { Calculator } from '../src/tools/calculator';

describe('Calculator', () => {
  test('suma correctamente', () => {
    expect(Calculator.calculate({
      operation: 'add',
      a: 5,
      b: 3,
    })).toBe(8);
  });
  
  test('maneja división por cero', () => {
    expect(() => {
      Calculator.calculate({
        operation: 'divide',
        a: 10,
        b: 0,
      });
    }).toThrow('División por cero no permitida');
  });
});
```

### 2. Test de Integración

```typescript
// tests/integration.test.ts
import { spawn } from 'child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

describe('Servidor MCP', () => {
  let client: Client;
  let transport: StdioClientTransport;
  
  beforeAll(async () => {
    transport = new StdioClientTransport({
      command: 'node',
      args: ['./dist/index.js'],
    });
    
    client = new Client({
      name: 'test-client',
      version: '1.0.0',
    }, {
      capabilities: {}
    });
    
    await client.connect(transport);
  });
  
  afterAll(async () => {
    await client.close();
  });
  
  test('lista herramientas correctamente', async () => {
    const result = await client.listTools();
    expect(result.tools).toHaveLength(1);
    expect(result.tools[0].name).toBe('calculate');
  });
  
  test('ejecuta cálculos', async () => {
    const result = await client.callTool('calculate', {
      operation: 'multiply',
      a: 7,
      b: 6,
    });
    
    expect(result.content[0].text).toContain('42');
  });
});
```

## Debugging y Troubleshooting

### 1. Modo Debug

```typescript
// src/utils/debug.ts
const DEBUG = process.env.DEBUG === 'true';

export function debug(message: string, data?: any) {
  if (DEBUG) {
    console.error(`[DEBUG] ${new Date().toISOString()} - ${message}`, data || '');
  }
}

// Usar en el servidor
debug('Herramienta ejecutada', { tool: name, args });
```

### 2. Manejo de Errores Mejorado

```typescript
// src/utils/errors.ts
export class MCPError extends Error {
  constructor(
    message: string,
    public code: number = -32603,
    public data?: any
  ) {
    super(message);
    this.name = 'MCPError';
  }
}

export function handleError(error: unknown): MCPError {
  if (error instanceof MCPError) {
    return error;
  }
  
  if (error instanceof Error) {
    return new MCPError(error.message, -32603, {
      stack: error.stack,
    });
  }
  
  return new MCPError('Error desconocido', -32603, error);
}
```

### 3. Logs Estructurados

```typescript
// src/utils/logger.ts
interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
}

export class Logger {
  private logs: LogEntry[] = [];
  
  log(level: LogEntry['level'], message: string, data?: any) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
    };
    
    this.logs.push(entry);
    
    // Escribir a stderr para no interferir con stdio
    console.error(JSON.stringify(entry));
  }
  
  getLogs(): LogEntry[] {
    return this.logs;
  }
}
```

## Ejecutar y Probar el Servidor

### 1. Compilar y Ejecutar

```bash
# Compilar TypeScript
npm run build

# Ejecutar servidor
npm start

# O en modo desarrollo
npm run dev
```

### 2. Probar con MCP Inspector

```bash
# Instalar inspector si no lo tienes
npm install -g @modelcontextprotocol/inspector

# Ejecutar inspector
mcp-inspector node ./dist/index.js
```

### 3. Verificar Funcionamiento

En el MCP Inspector:
1. Verifica que las herramientas aparezcan en la lista
2. Ejecuta la calculadora con diferentes operaciones
3. Lee el recurso de información del sistema
4. Prueba los prompts predefinidos

## Ejercicios Prácticos

1. **Agregar Nueva Operación**: Añade operaciones de potencia y raíz cuadrada a la calculadora
2. **Nuevo Recurso**: Implementa un recurso que muestre el contenido de un archivo
3. **Prompt Personalizado**: Crea un prompt para generar código
4. **Validación Mejorada**: Implementa validación más estricta para las entradas
5. **Logging**: Añade logging detallado a todas las operaciones

## Problemas Comunes y Soluciones

### 1. "Cannot find module"
- Verifica que has compilado el código: `npm run build`
- Asegúrate de que `package.json` tiene `"type": "module"`

### 2. "Permission denied"
- En Unix/Linux/macOS: `chmod +x dist/index.js`
- Verifica permisos del directorio

### 3. "Server not responding"
- Verifica que no estés escribiendo a stdout
- Usa console.error para logs
- Revisa que el transporte sea stdio

### 4. "Invalid JSON-RPC"
- Asegúrate de responder con la estructura correcta
- Incluye siempre `jsonrpc: "2.0"`
- Mantén el mismo `id` en las respuestas

## Próximo Capítulo

En el Capítulo 5, profundizaremos en la implementación de herramientas más complejas:
- Herramientas asíncronas
- Manejo de archivos
- Integración con APIs externas
- Herramientas con estado
- Validación avanzada

---

**Checkpoint**: Antes de continuar, asegúrate de que tu servidor:
- ✅ Se inicia correctamente
- ✅ Lista herramientas en el inspector
- ✅ Ejecuta cálculos sin errores
- ✅ Proporciona información del sistema
- ✅ Responde a prompts