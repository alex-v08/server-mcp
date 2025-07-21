# 🔧 Capítulo 2: Conceptos Básicos

> [!info] **Información del Capítulo**
> - **Nivel:** Principiante
> - **Tiempo estimado:** 4-5 horas
> - **Prerrequisitos:** [[📖 01 - Introducción a MCP|Capítulo 1 completado]]
> - **Objetivo:** Dominar los fundamentos técnicos del protocolo MCP

#roadmap-mcp #fundamentos #json-rpc #protocolo
**Tipo:** capitulo
**Descripción:** Conceptos técnicos fundamentales del protocolo MCP
**Nivel:** Principiante
**Tiempo:** 4-5 horas

---

## 🎯 ¿Qué Aprenderás?

Al finalizar este capítulo podrás:
- [x] Entender el protocolo JSON-RPC 2.0 en profundidad
- [x] Identificar los tipos de mensajes y su estructura
- [x] Explicar el ciclo de vida de una conexión MCP
- [x] Implementar manejo básico de errores
- [x] Configurar transporte de datos

## 🌐 El Protocolo JSON-RPC 2.0

MCP está construido sobre **JSON-RPC 2.0**, un protocolo simple y ligero para llamadas a procedimientos remotos.

> [!note] **¿Por qué JSON-RPC?**
> - **Simplicidad:** Fácil de implementar y debuggear
> - **Ligereza:** Overhead mínimo de protocolo
> - **Bidireccional:** Tanto cliente como servidor pueden iniciar llamadas
> - **Estándar:** Especificación bien definida y ampliamente adoptada

### Anatomía de un Mensaje JSON-RPC

```json
{
  "jsonrpc": "2.0",    // Versión del protocolo (obligatorio)
  "id": 1,             // Identificador único (excepto notificaciones)
  "method": "tools/list", // Método a invocar
  "params": {}         // Parámetros del método
}
```

## 📨 Tipos de Mensajes

### 1. Request (Solicitud)

> Mensaje que **requiere una respuesta**

```json
{
  "jsonrpc": "2.0",
  "id": 42,
  "method": "tools/call",
  "params": {
    "name": "calculate",
    "arguments": {
      "operation": "add",
      "a": 10,
      "b": 5
    }
  }
}
```

**Características:**
- ✅ Incluye `id` para correlacionar respuesta
- ✅ El servidor **debe** responder
- ✅ Puede usar cualquier tipo para `id` (string, number, null)

### 2. Response (Respuesta)

> Respuesta a una solicitud, **contiene resultado o error**

#### Respuesta Exitosa
```json
{
  "jsonrpc": "2.0",
  "id": 42,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "Resultado: 15"
      }
    ]
  }
}
```

#### Respuesta con Error
```json
{
  "jsonrpc": "2.0",
  "id": 42,
  "error": {
    "code": -32603,
    "message": "Error interno del servidor",
    "data": {
      "details": "División por cero no permitida"
    }
  }
}
```

### 3. Notification (Notificación)

> Mensaje **unidireccional** que no requiere respuesta

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized",
  "params": {
    "serverInfo": {
      "name": "mi-servidor-mcp",
      "version": "1.0.0"
    }
  }
}
```

**Características:**
- ❌ **NO incluye** `id`
- ❌ **NO espera** respuesta
- ✅ Útil para eventos y actualizaciones

## 🔄 Ciclo de Vida de una Conexión

### Fase 1: Inicialización

```mermaid
sequenceDiagram
    participant C as Cliente
    participant S as Servidor
    
    Note over C,S: 1. Establecer conexión
    C->>S: Conectar (stdio/http)
    
    Note over C,S: 2. Intercambio de capacidades
    C->>S: initialize request
    Note right of S: Servidor valida<br/>capacidades del cliente
    S->>C: initialize response
    
    Note over C,S: 3. Confirmación
    C->>S: initialized notification
    
    Note over C,S: 4. Listo para comunicarse
    rect rgb(200, 255, 200)
        Note over C,S: Conexión establecida
    end
```

#### Mensaje de Inicialización

**Cliente → Servidor:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "roots": {
        "listChanged": true
      },
      "sampling": {}
    },
    "clientInfo": {
      "name": "mi-cliente-mcp",
      "version": "1.0.0"
    }
  }
}
```

**Servidor → Cliente:**
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {},
      "resources": {
        "subscribe": true,
        "listChanged": true
      },
      "prompts": {
        "listChanged": true
      }
    },
    "serverInfo": {
      "name": "mi-servidor-mcp",
      "version": "1.0.0"
    }
  }
}
```

### Fase 2: Negociación de Capacidades

> [!important] **Capacidades del Cliente**
> ```typescript
> interface ClientCapabilities {
>   experimental?: Record<string, unknown>;
>   sampling?: {
>     maxTokens?: number;
>   };
>   roots?: {
>     listChanged?: boolean;
>   };
> }
> ```

> [!important] **Capacidades del Servidor**
> ```typescript
> interface ServerCapabilities {
>   tools?: Record<string, unknown>;
>   resources?: {
>     subscribe?: boolean;
>     listChanged?: boolean;
>   };
>   prompts?: {
>     listChanged?: boolean;
>   };
>   logging?: Record<string, unknown>;
> }
> ```

### Fase 3: Comunicación Activa

Una vez establecida la conexión:

```mermaid
graph LR
    A[Cliente] -->|tools/list| B[Servidor]
    B -->|Lista de tools| A
    A -->|tools/call| B
    B -->|Resultado| A
    A -->|resources/list| B
    B -->|Lista de resources| A
    A -->|resources/read| B
    B -->|Contenido| A
```

### Fase 4: Cierre de Conexión

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/cancelled",
  "params": {
    "requestId": "123",
    "reason": "Usuario canceló la operación"
  }
}
```

## 🚛 Transporte de Datos

### 1. Standard Input/Output (stdio)

> **Método más común** para procesos locales

**Ventajas:**
- ✅ Simple de implementar
- ✅ Seguro (proceso local)
- ✅ No requiere configuración de red

**Configuración:**
```json
{
  "mcp": {
    "server": {
      "command": "node",
      "args": ["./dist/index.js"],
      "transport": "stdio"
    }
  }
}
```

**Implementación en Node.js:**
```typescript
// Servidor
process.stdin.on('data', (data) => {
  const message = JSON.parse(data.toString());
  handleMessage(message);
});

function sendResponse(response: any) {
  process.stdout.write(JSON.stringify(response) + '\n');
}

// Cliente
const serverProcess = spawn('node', ['server.js']);
serverProcess.stdin.write(JSON.stringify(request) + '\n');
```

### 2. HTTP con SSE (Server-Sent Events)

> **Para servidores remotos** y aplicaciones web

**Ventajas:**
- ✅ Permite servidores remotos
- ✅ Compatible con proxies/firewalls
- ✅ Streaming de datos en tiempo real

**Configuración:**
```typescript
// Servidor HTTP
app.post('/mcp', (req, res) => {
  const message = req.body;
  const response = handleMessage(message);
  res.json(response);
});

// SSE para notificaciones
app.get('/mcp/events', (req, res) => {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive'
  });
  
  // Enviar eventos
  res.write(`data: ${JSON.stringify(notification)}\n\n`);
});
```

### 3. WebSockets (Experimental)

> **Para aplicaciones web** que requieren comunicación bidireccional

```typescript
// Servidor WebSocket
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', (ws) => {
  ws.on('message', (data) => {
    const message = JSON.parse(data.toString());
    const response = handleMessage(message);
    ws.send(JSON.stringify(response));
  });
});
```

## 🔧 Manejo de Estados

### Estados del Servidor

```mermaid
stateDiagram-v2
    [*] --> Uninitialized
    Uninitialized --> Initializing : initialize request
    Initializing --> Ready : initialize response + initialized notification
    Ready --> Ready : Normal operation
    Ready --> ShuttingDown : shutdown request
    ShuttingDown --> Stopped
    Stopped --> [*]
    
    Initializing --> Error : initialization fails
    Ready --> Error : fatal error
    Error --> [*]
```

### Estados de Recursos

Los recursos pueden tener estados dinámicos:

```typescript
interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
  // Metadatos dinámicos
  metadata?: {
    lastModified?: string;
    size?: number;
    readOnly?: boolean;
    cached?: boolean;
    version?: string;
  };
}
```

## 📊 Sistema de Tipos con JSON Schema

MCP utiliza **JSON Schema** para definir tipos de manera declarativa:

### Definición de Tool

```typescript
interface Tool {
  name: string;
  description?: string;
  inputSchema: {
    type: "object";
    properties: {
      [key: string]: JSONSchema;
    };
    required?: string[];
    additionalProperties?: boolean;
  };
}
```

### Ejemplo Práctico: Tool de Cálculo

```typescript
const calculateTool: Tool = {
  name: "calculate",
  description: "Realiza operaciones matemáticas básicas",
  inputSchema: {
    type: "object",
    properties: {
      operation: {
        type: "string",
        enum: ["add", "subtract", "multiply", "divide"],
        description: "Operación a realizar"
      },
      a: {
        type: "number",
        description: "Primer operando"
      },
      b: {
        type: "number", 
        description: "Segundo operando"
      }
    },
    required: ["operation", "a", "b"],
    additionalProperties: false
  }
};
```

### Validación con Zod

```typescript
import { z } from 'zod';

// Schema de validación
const CalculateSchema = z.object({
  operation: z.enum(['add', 'subtract', 'multiply', 'divide']),
  a: z.number(),
  b: z.number()
});

// Validación en runtime
function validateInput(params: unknown) {
  try {
    return CalculateSchema.parse(params);
  } catch (error) {
    throw new Error(`Parámetros inválidos: ${error.message}`);
  }
}
```

## ⚠️ Manejo de Errores

### Códigos de Error Estándar

```typescript
enum ErrorCode {
  // Errores JSON-RPC estándar
  ParseError = -32700,        // JSON inválido
  InvalidRequest = -32600,    // Request malformado
  MethodNotFound = -32601,    // Método no existe
  InvalidParams = -32602,     // Parámetros inválidos
  InternalError = -32603,     // Error interno
  
  // Errores específicos de MCP
  ResourceNotFound = -32001,
  ResourceAccessDenied = -32002,
  ToolExecutionError = -32003,
  InvalidToolInput = -32004,
  PromptNotFound = -32005,
  SamplingError = -32006
}
```

### Estructura de Error Completa

```typescript
interface MCPError {
  code: number;
  message: string;
  data?: {
    type?: string;
    details?: any;
    stackTrace?: string;
    context?: Record<string, any>;
  };
}
```

### Manejo Práctico de Errores

```typescript
class MCPErrorHandler {
  static handleToolError(error: unknown, toolName: string): MCPError {
    if (error instanceof ValidationError) {
      return {
        code: ErrorCode.InvalidToolInput,
        message: `Parámetros inválidos para ${toolName}`,
        data: {
          type: 'ValidationError',
          details: error.errors,
          toolName
        }
      };
    }
    
    if (error instanceof Error) {
      return {
        code: ErrorCode.ToolExecutionError,
        message: `Error ejecutando ${toolName}: ${error.message}`,
        data: {
          type: error.constructor.name,
          stackTrace: error.stack,
          toolName
        }
      };
    }
    
    return {
      code: ErrorCode.InternalError,
      message: 'Error interno desconocido',
      data: { toolName, error: String(error) }
    };
  }
}
```

## 🔒 Seguridad y Permisos

### Autenticación Básica

```typescript
interface AuthenticatedRequest {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params: any;
  meta?: {
    authToken?: string;
    clientId?: string;
    userId?: string;
  };
}
```

### Control de Acceso

```typescript
interface ResourcePermissions {
  read: boolean;
  write: boolean;
  delete: boolean;
  subscribe: boolean;
}

interface ToolPermissions {
  execute: boolean;
  parameters?: {
    allowedValues?: Record<string, any[]>;
    forbiddenParams?: string[];
  };
}
```

### Validación de Entrada Robusta

```typescript
class SecurityValidator {
  static validateToolInput(tool: Tool, params: any): any {
    // 1. Validación de schema JSON
    const ajv = new Ajv();
    const validate = ajv.compile(tool.inputSchema);
    
    if (!validate(params)) {
      throw new ValidationError(validate.errors);
    }
    
    // 2. Sanitización de strings
    if (typeof params === 'object') {
      for (const [key, value] of Object.entries(params)) {
        if (typeof value === 'string') {
          params[key] = this.sanitizeString(value);
        }
      }
    }
    
    // 3. Validaciones de seguridad específicas
    this.validateSecurityConstraints(tool.name, params);
    
    return params;
  }
  
  private static sanitizeString(input: string): string {
    return input
      .replace(/[<>]/g, '') // Remover HTML tags
      .replace(/javascript:/gi, '') // Remover JS URLs
      .trim();
  }
}
```

## 📝 Logging y Debugging

### Niveles de Log

```typescript
enum LogLevel {
  DEBUG = "debug",
  INFO = "info", 
  WARNING = "warning",
  ERROR = "error"
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
  requestId?: string;
}
```

### Logger Estructurado

```typescript
class StructuredLogger {
  constructor(private minLevel: LogLevel = LogLevel.INFO) {}
  
  log(level: LogLevel, message: string, data?: any, requestId?: string): void {
    if (this.shouldLog(level)) {
      const entry: LogEntry = {
        level,
        message,
        timestamp: new Date().toISOString(),
        data,
        requestId
      };
      
      // Escribir a stderr para no interferir con stdio
      console.error(JSON.stringify(entry));
    }
  }
  
  debug(message: string, data?: any): void {
    this.log(LogLevel.DEBUG, message, data);
  }
  
  info(message: string, data?: any): void {
    this.log(LogLevel.INFO, message, data);
  }
  
  warn(message: string, data?: any): void {
    this.log(LogLevel.WARNING, message, data);
  }
  
  error(message: string, error?: any): void {
    this.log(LogLevel.ERROR, message, {
      error: error?.message,
      stack: error?.stack
    });
  }
}
```

## 🧪 Herramientas de Debugging

### 1. Inspector de Mensajes

```typescript
class MessageInspector {
  private messages: Array<{
    direction: 'in' | 'out';
    timestamp: number;
    message: any;
  }> = [];
  
  inspect(direction: 'in' | 'out', message: any): void {
    this.messages.push({
      direction,
      timestamp: Date.now(),
      message: JSON.parse(JSON.stringify(message)) // Deep clone
    });
    
    // Mantener solo los últimos 1000 mensajes
    if (this.messages.length > 1000) {
      this.messages.shift();
    }
  }
  
  export(): string {
    return JSON.stringify(this.messages, null, 2);
  }
  
  filter(criteria: {
    method?: string;
    direction?: 'in' | 'out';
    since?: number;
  }): any[] {
    return this.messages.filter(msg => {
      if (criteria.method && msg.message.method !== criteria.method) {
        return false;
      }
      if (criteria.direction && msg.direction !== criteria.direction) {
        return false;
      }
      if (criteria.since && msg.timestamp < criteria.since) {
        return false;
      }
      return true;
    });
  }
}
```

### 2. Validador de Esquemas

```typescript
class SchemaValidator {
  private ajv = new Ajv({ allErrors: true });
  
  validateMessage(message: any): { valid: boolean; errors?: string[] } {
    // Schema base para mensajes JSON-RPC
    const baseSchema = {
      type: 'object',
      properties: {
        jsonrpc: { const: '2.0' },
        method: { type: 'string' },
        id: { type: ['string', 'number', 'null'] },
        params: { type: 'object' }
      },
      required: ['jsonrpc'],
      additionalProperties: false
    };
    
    const validate = this.ajv.compile(baseSchema);
    const valid = validate(message);
    
    if (!valid) {
      return {
        valid: false,
        errors: validate.errors?.map(err => 
          `${err.instancePath}: ${err.message}`
        )
      };
    }
    
    return { valid: true };
  }
}
```

## 🎯 Mejores Prácticas

### 1. Diseño de APIs Consistente

> [!tip] **Convenciones de Nomenclatura**
> - **Methods:** `categoria/accion` (ej: `tools/call`, `resources/read`)
> - **Parameters:** `camelCase` para JavaScript/TypeScript
> - **Resources:** URI scheme consistente (ej: `file://`, `db://`, `api://`)

### 2. Manejo Robusto de Errores

```typescript
// ✅ Buena práctica
async function executeTool(name: string, params: any): Promise<any> {
  try {
    // Validar entrada
    const validatedParams = validateToolInput(name, params);
    
    // Ejecutar herramienta
    const result = await toolRegistry.execute(name, validatedParams);
    
    // Validar salida
    return validateToolOutput(name, result);
    
  } catch (error) {
    logger.error(`Tool execution failed: ${name}`, error);
    throw MCPErrorHandler.handleToolError(error, name);
  }
}
```

### 3. Optimización de Rendimiento

```typescript
// Cache de herramientas
const toolCache = new Map<string, Tool>();

// Lazy loading de recursos
async function getResource(uri: string): Promise<Resource> {
  if (resourceCache.has(uri)) {
    return resourceCache.get(uri)!;
  }
  
  const resource = await loadResource(uri);
  resourceCache.set(uri, resource);
  return resource;
}
```

### 4. Compatibilidad

```typescript
// Soporte para versiones anteriores
function negotiateProtocolVersion(clientVersion: string): string {
  const supportedVersions = ['2024-11-05', '2024-10-07'];
  
  if (supportedVersions.includes(clientVersion)) {
    return clientVersion;
  }
  
  // Fallback a versión más compatible
  return supportedVersions[supportedVersions.length - 1];
}
```

---

## ✅ Checkpoint del Capítulo

Antes de continuar, asegúrate de poder:

- [ ] Explicar la estructura de mensajes JSON-RPC
- [ ] Identificar los 4 tipos de mensajes principales
- [ ] Describir el ciclo de vida completo de una conexión
- [ ] Implementar manejo básico de errores
- [ ] Configurar al menos un tipo de transporte

## 🔄 Próximo Paso

¿Listo para configurar tu entorno de desarrollo? Continúa con:

[[⚙️ 03 - Configuración del Entorno|➡️ Capítulo 3: Configuración del Entorno]]

---

**Tags relacionados:** #json-rpc #protocolo #mensajes #errores #transporte #debugging