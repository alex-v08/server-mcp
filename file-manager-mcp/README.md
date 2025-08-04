# Agente MCP - Ejemplo Completo

Este es un ejemplo completo de cómo crear un agente MCP (Model Context Protocol) desde cero.

## 🎯 ¿Qué es un Agente MCP?

Un agente MCP es un servidor que expone funcionalidades a Claude mediante:

1. **Tools (Herramientas)**: Funciones que Claude puede ejecutar
2. **Resources (Recursos)**: Información que Claude puede leer
3. **Prompts**: Plantillas de conversación predefinidas

## 📁 Estructura del Agente

```
file-manager-mcp/
├── src/
│   ├── index.ts          # Punto de entrada principal
│   ├── tools/            # Implementación de herramientas
│   ├── resources/        # Proveedores de recursos
│   ├── prompts/          # Definiciones de prompts
│   └── types/            # Tipos TypeScript
├── package.json          # Configuración del proyecto
├── tsconfig.json         # Configuración TypeScript
└── README.md            # Documentación
```

## 🚀 Cómo Funciona

### 1. Servidor Principal (index.ts)

El servidor se conecta mediante STDIO y maneja tres tipos de solicitudes:
- Listar herramientas disponibles
- Ejecutar herramientas
- Proveer recursos

### 2. Herramientas

Las herramientas son funciones que Claude puede llamar:

```typescript
const tools = [{
  name: 'list_files',
  description: 'Lista archivos en un directorio',
  inputSchema: {
    type: 'object',
    properties: {
      path: { type: 'string' }
    }
  }
}];
```

### 3. Recursos

Los recursos proveen información estática o dinámica:

```typescript
const resources = [{
  uri: 'file://current-dir',
  name: 'Directorio actual',
  mimeType: 'application/json'
}];
```

## 📦 Instalación

1. Instalar dependencias:
```bash
cd file-manager-mcp
npm install
```

2. Compilar TypeScript:
```bash
npm run build
```

3. Configurar en Claude:
```json
{
  "mcpServers": {
    "file-manager": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/ruta/a/file-manager-mcp"
    }
  }
}
```

## 🛠️ Desarrollo

Para desarrollar tu propio agente:

1. **Define las herramientas** que necesitas
2. **Implementa la lógica** de cada herramienta
3. **Agrega recursos** si necesitas proveer información
4. **Crea prompts** para guiar interacciones complejas
5. **Prueba** con el MCP Inspector

## 📚 Documentación Completa

Ver el roadmap completo en `/roadmap-mcp/` para aprender más sobre:
- Conceptos avanzados
- Mejores prácticas
- Seguridad
- Testing
- Integración con clientes