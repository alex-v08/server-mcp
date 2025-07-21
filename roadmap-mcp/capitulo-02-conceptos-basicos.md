# Capítulo 2: Conceptos Básicos de MCP

## El Protocolo JSON-RPC

MCP está construido sobre JSON-RPC 2.0, un protocolo simple y ligero para llamadas a procedimientos remotos. Cada mensaje en MCP sigue esta estructura:

### Tipos de Mensajes

#### 1. Request (Solicitud)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/list",
  "params": {}
}
```

#### 2. Response (Respuesta)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "tools": [
      {
        "name": "calculate",
        "description": "Perform calculations",
        "inputSchema": { ... }
      }
    ]
  }
}
```

#### 3. Notification (Notificación)
```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized",
  "params": {}
}
```

#### 4. Error (Error)
```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "error": {
    "code": -32600,
    "message": "Invalid Request"
  }
}
```

## Ciclo de Vida de una Conexión MCP

### 1. Inicialización

```mermaid
sequenceDiagram
    Cliente->>Servidor: initialize request
    Servidor->>Cliente: initialize response
    Cliente->>Servidor: initialized notification
    Servidor->>Cliente: Ready to communicate
```

### 2. Negociación de Capacidades

Durante la inicialización, cliente y servidor intercambian sus capacidades:

```typescript
interface ClientCapabilities {
  experimental?: Record<string, unknown>;
  sampling?: {
    maxTokens?: number;
  };
  roots?: {
    listChanged?: boolean;
  };
}

interface ServerCapabilities {
  tools?: Record<string, unknown>;
  resources?: {
    subscribe?: boolean;
    listChanged?: boolean;
  };
  prompts?: {
    listChanged?: boolean;
  };
  logging?: Record<string, unknown>;
}
```

### 3. Comunicación Activa

Una vez establecida la conexión, el cliente puede:
- Listar y ejecutar herramientas
- Acceder a recursos
- Usar prompts predefinidos
- Recibir notificaciones del servidor

### 4. Cierre de Conexión

```typescript
// Cliente envía notificación de cierre
{
  "jsonrpc": "2.0",
  "method": "notifications/cancelled",
  "params": {
    "requestId": "123",
    "reason": "User cancelled operation"
  }
}
```

## Transporte de Datos

MCP soporta múltiples mecanismos de transporte:

### 1. Standard Input/Output (stdio)

El método más común para procesos locales:

```typescript
// Configuración en package.json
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

### 2. HTTP con SSE (Server-Sent Events)

Para servidores remotos:

```typescript
// Cliente se conecta vía HTTP
const transport = new HttpTransport({
  url: "http://localhost:3000/mcp",
  headers: {
    "Authorization": "Bearer token"
  }
});
```

## Manejo de Estados

### Estados del Servidor

1. **Uninitialized**: Servidor iniciado pero no inicializado
2. **Initializing**: Procesando solicitud de inicialización
3. **Ready**: Listo para recibir solicitudes
4. **Shutting Down**: En proceso de cierre
5. **Stopped**: Servidor detenido

### Estados de Recursos

Los recursos pueden tener estados dinámicos:

```typescript
interface Resource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
  // Estado del recurso
  metadata?: {
    lastModified?: string;
    size?: number;
    readOnly?: boolean;
  };
}
```

## Sistema de Tipos

MCP utiliza JSON Schema para definir tipos:

### Ejemplo: Definición de Tool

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
  };
}

// Implementación
const calculateTool: Tool = {
  name: "calculate",
  description: "Perform mathematical calculations",
  inputSchema: {
    type: "object",
    properties: {
      expression: {
        type: "string",
        description: "Mathematical expression to evaluate"
      }
    },
    required: ["expression"]
  }
};
```

## Manejo de Errores

### Códigos de Error Estándar

```typescript
enum ErrorCode {
  // Errores JSON-RPC estándar
  ParseError = -32700,
  InvalidRequest = -32600,
  MethodNotFound = -32601,
  InvalidParams = -32602,
  InternalError = -32603,
  
  // Errores específicos de MCP
  ResourceNotFound = -32001,
  ResourceAccessDenied = -32002,
  ToolExecutionError = -32003,
  InvalidToolInput = -32004
}
```

### Manejo de Errores en la Práctica

```typescript
try {
  const result = await executeTool(toolName, params);
  return { result };
} catch (error) {
  return {
    error: {
      code: ErrorCode.ToolExecutionError,
      message: error.message,
      data: {
        toolName,
        originalError: error.toString()
      }
    }
  };
}
```

## Seguridad y Permisos

### 1. Autenticación

```typescript
// Ejemplo de autenticación con token
interface AuthenticatedRequest {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params: any;
  meta?: {
    authToken: string;
  };
}
```

### 2. Control de Acceso

```typescript
// Definir permisos por recurso
interface ResourcePermissions {
  read: boolean;
  write: boolean;
  delete: boolean;
  subscribe: boolean;
}
```

### 3. Validación de Entrada

```typescript
// Validar parámetros antes de ejecutar
function validateToolInput(tool: Tool, params: any): boolean {
  const ajv = new Ajv();
  const validate = ajv.compile(tool.inputSchema);
  return validate(params);
}
```

## Logging y Debugging

### Niveles de Log

```typescript
enum LogLevel {
  DEBUG = "debug",
  INFO = "info",
  WARNING = "warning",
  ERROR = "error"
}

// Enviar logs al cliente
server.sendLog({
  level: LogLevel.INFO,
  message: "Tool executed successfully",
  data: { toolName, duration: "150ms" }
});
```

### Herramientas de Debugging

1. **Inspector de Mensajes**: Captura y analiza mensajes JSON-RPC
2. **Validador de Esquemas**: Verifica que los mensajes cumplan con el protocolo
3. **Monitor de Estado**: Rastrea cambios de estado en tiempo real

## Mejores Prácticas Básicas

### 1. Diseño de APIs Consistente

- Usa nombres descriptivos y consistentes
- Sigue convenciones de nomenclatura (camelCase para JavaScript/TypeScript)
- Documenta todos los parámetros y respuestas

### 2. Manejo Robusto de Errores

- Siempre valida entrada antes de procesar
- Proporciona mensajes de error descriptivos
- Incluye información de debugging cuando sea apropiado

### 3. Optimización de Rendimiento

- Implementa paginación para listas grandes
- Usa caché cuando sea apropiado
- Minimiza el tamaño de las respuestas

### 4. Compatibilidad

- Soporta versiones anteriores del protocolo
- Usa capacidades para features opcionales
- Documenta cambios breaking

## Ejercicios Prácticos

1. **Analizar Mensajes**: Captura mensajes entre un cliente y servidor MCP existente
2. **Validar Esquemas**: Crea un validador JSON Schema para tus propios tipos
3. **Simular Estados**: Implementa una máquina de estados simple para un servidor
4. **Manejo de Errores**: Crea un sistema de manejo de errores robusto con logging

## Próximo Capítulo

En el Capítulo 3, configuraremos nuestro entorno de desarrollo para crear servidores MCP, incluyendo:
- Instalación de herramientas necesarias
- Configuración del proyecto
- Estructura de archivos recomendada
- Herramientas de testing y debugging

---

**Recursos del Capítulo**:
- [Especificación JSON-RPC 2.0](https://www.jsonrpc.org/specification)
- [JSON Schema](https://json-schema.org/)
- [Ejemplos de Mensajes MCP](https://github.com/modelcontextprotocol/examples)