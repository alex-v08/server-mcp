#!/bin/bash

# Script para crear un nuevo servidor MCP
# Uso: ./scripts/new-server.sh [nombre-servidor] [descripcion]

set -e

if [ $# -ne 2 ]; then
    echo "❌ Uso: $0 [nombre-servidor] [descripcion]"
    echo "📝 Ejemplo: $0 docker-mcp-server 'Servidor para gestión Docker'"
    exit 1
fi

SERVER_NAME="$1"
DESCRIPTION="$2"
SERVER_DIR="${SERVER_NAME}"

echo "🚀 Creando nuevo servidor MCP: ${SERVER_NAME}"
echo "📝 Descripción: ${DESCRIPTION}"
echo

# Crear estructura de directorios
echo "📁 Creando estructura de directorios..."
mkdir -p "${SERVER_DIR}"/{src/{tools,resources,prompts,utils,types},docs,tests}

# Crear package.json
echo "📦 Creando package.json..."
cat > "${SERVER_DIR}/package.json" << EOF
{
  "name": "${SERVER_NAME}",
  "version": "1.0.0",
  "description": "${DESCRIPTION}",
  "type": "module",
  "main": "dist/index.js",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch",
    "start": "node dist/index.js",
    "test": "jest",
    "test:watch": "jest --watch",
    "lint": "eslint src --ext .ts",
    "lint:fix": "eslint src --ext .ts --fix",
    "clean": "rm -rf dist"
  },
  "keywords": ["mcp", "server", "claude", "automation"],
  "author": "Tu Nombre",
  "license": "MIT",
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
    "typescript": "^5.0.0"
  }
}
EOF

# Crear tsconfig.json
echo "⚙️ Creando tsconfig.json..."
cat > "${SERVER_DIR}/tsconfig.json" << EOF
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ES2022",
    "moduleResolution": "node",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "declaration": true,
    "declarationMap": true,
    "sourceMap": true,
    "resolveJsonModule": true,
    "allowSyntheticDefaultImports": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
EOF

# Crear .env.example
echo "🔧 Creando .env.example..."
cat > "${SERVER_DIR}/.env.example" << EOF
# Configuración General
LOG_LEVEL=info
LOG_FORMAT=json

# Configuración de Seguridad
MAX_CONNECTIONS=5
CONNECTION_TIMEOUT=30000
COMMAND_TIMEOUT=60000

# Rate Limiting
MAX_REQUESTS_PER_MINUTE=60

# Auditoría
ENABLE_AUDIT_LOG=true
AUDIT_LOG_FILE=${SERVER_NAME}-audit.log

# Configuración específica del servidor
# Añadir variables específicas aquí
EOF

# Crear index.ts básico
echo "📝 Creando index.ts básico..."
cat > "${SERVER_DIR}/src/index.ts" << EOF
#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

// TODO: Importar herramientas, recursos y prompts

const SERVER_NAME = '${SERVER_NAME}';
const SERVER_VERSION = '1.0.0';

class ${SERVER_NAME.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')} {
  private server: Server;

  constructor() {
    this.server = new Server(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: '${DESCRIPTION}'
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {}
        }
      }
    );

    this.setupToolHandlers();
    this.setupResourceHandlers();
    this.setupPromptHandlers();
    this.setupErrorHandlers();
  }

  private setupToolHandlers() {
    // TODO: Implementar manejadores de herramientas
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return { tools: [] };
    });

    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      throw new Error(\`Herramienta no implementada: \${request.params.name}\`);
    });
  }

  private setupResourceHandlers() {
    // TODO: Implementar manejadores de recursos
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return { resources: [] };
    });

    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      throw new Error(\`Recurso no encontrado: \${request.params.uri}\`);
    });
  }

  private setupPromptHandlers() {
    // TODO: Implementar manejadores de prompts
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return { prompts: [] };
    });

    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      throw new Error(\`Prompt no encontrado: \${request.params.name}\`);
    });
  }

  private setupErrorHandlers() {
    this.server.onerror = (error) => {
      console.error('[MCP Server Error]', error);
    };

    process.on('SIGINT', async () => {
      console.error('🔄 Cerrando ${SERVER_NAME}...');
      await this.server.close();
      process.exit(0);
    });
  }

  async start() {
    const transport = new StdioServerTransport();
    
    console.error(\`🚀 Iniciando \${SERVER_NAME} v\${SERVER_VERSION}\`);
    console.error('📡 Protocolo: Model Context Protocol (MCP)');
    console.error('🔧 Descripción: ${DESCRIPTION}');
    
    await this.server.connect(transport);
    console.error('✅ Servidor MCP iniciado correctamente');
  }
}

// Iniciar servidor
const server = new ${SERVER_NAME.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join('')}();
server.start().catch((error) => {
  console.error('❌ Error iniciando servidor MCP:', error);
  process.exit(1);
});
EOF

# Crear archivos de documentación Obsidian
echo "📚 Creando documentación Obsidian..."

# Página de inicio
PRETTY_NAME=$(echo "${SERVER_NAME}" | sed 's/-/ /g' | sed 's/\b\w/\U&/g')
cat > "${SERVER_DIR}/docs/🏠 ${PRETTY_NAME} - Inicio.md" << EOF
# 🏠 ${PRETTY_NAME} - Documentación

> **${DESCRIPTION}**

## 🚀 Inicio Rápido

1. [[📦 Instalación y Configuración]] - Configurar el servidor MCP
2. [[🛠️ Herramientas Disponibles]] - Usar las herramientas disponibles
3. [[🤖 Prompts de Administración]] - Administración guiada

## 🎯 Componentes Principales

### Core del Sistema
- [[🔧 Arquitectura del Sistema]] - Diseño y componentes
- [[🔐 Capa de Seguridad]] - Validación y protección

### Funcionalidades
- [[🛠️ Herramientas Disponibles]] - Herramientas principales
- [[📋 Recursos Informativos]] - Recursos de información
- [[🤖 Prompts de Administración]] - Asistentes guiados

## 📈 Estadísticas del Proyecto

> [!info] Características Técnicas
> - **Herramientas**: TBD
> - **Recursos**: TBD
> - **Prompts**: TBD
> - **Estado**: 🚧 En desarrollo

## 🏷️ Tags Principales

#${SERVER_NAME//-/} #mcp #server

---

**Última actualización**: \`= date(now)\`
EOF

# Página de instalación
cat > "${SERVER_DIR}/docs/📦 Instalación y Configuración.md" << EOF
# 📦 Instalación y Configuración

> **Guía para instalar y configurar ${PRETTY_NAME}**

## 🎯 Requisitos Previos

- Node.js >= 18.0.0
- npm >= 8.0.0
- Claude Code

## 🚀 Instalación

\`\`\`bash
# Instalar dependencias
npm install

# Compilar TypeScript
npm run build

# Iniciar servidor
npm start
\`\`\`

## ⚙️ Configuración de Claude Code

\`\`\`json
{
  "mcpServers": {
    "${SERVER_NAME}": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/ruta/a/${SERVER_DIR}"
    }
  }
}
\`\`\`

## 🏷️ Tags

#instalacion #configuracion #${SERVER_NAME//-/}
EOF

# Crear README específico
echo "📄 Creando README.md..."
cat > "${SERVER_DIR}/README.md" << EOF
# ${PRETTY_NAME}

${DESCRIPTION}

## 🌟 Características

- TODO: Listar características principales

## 🛠️ Herramientas Disponibles

- TODO: Documentar herramientas

## 📦 Instalación

\`\`\`bash
npm install
npm run build
npm start
\`\`\`

## 📚 Documentación

Ver documentación completa en [docs/](./docs/)

## 🤝 Contribución

1. Fork el repositorio
2. Crear branch feature
3. Implementar cambios
4. Enviar Pull Request

## 📄 Licencia

MIT License
EOF

# Crear archivos básicos para herramientas, recursos y prompts
echo "🔧 Creando archivos base..."

# Tools
cat > "${SERVER_DIR}/src/tools/example-tools.ts" << EOF
import { z } from 'zod';

// Ejemplo de esquema de validación
export const ExampleSchema = z.object({
  param1: z.string().min(1, 'Parámetro requerido'),
  param2: z.number().optional(),
});

// Ejemplo de herramienta
export class ExampleTools {
  static async exampleTool(params: z.infer<typeof ExampleSchema>) {
    // TODO: Implementar lógica de la herramienta
    return {
      success: true,
      data: params,
      message: 'Herramienta ejecutada correctamente'
    };
  }
}

// Definiciones de herramientas para MCP
export const exampleToolDefinitions = [
  {
    name: 'example_tool',
    description: 'Herramienta de ejemplo',
    inputSchema: {
      type: 'object',
      properties: {
        param1: {
          type: 'string',
          description: 'Parámetro de ejemplo'
        },
        param2: {
          type: 'number',
          description: 'Parámetro numérico opcional'
        }
      },
      required: ['param1']
    }
  }
];
EOF

# Resources
cat > "${SERVER_DIR}/src/resources/example-resources.ts" << EOF
export class ExampleResources {
  static async getExampleResource() {
    return {
      uri: 'example://resource',
      name: 'Recurso de Ejemplo',
      description: 'Descripción del recurso',
      mimeType: 'application/json',
      text: JSON.stringify({
        data: 'ejemplo',
        timestamp: new Date().toISOString()
      }, null, 2)
    };
  }
}

export const exampleResourceDefinitions = [
  {
    uri: 'example://resource',
    name: 'Recurso de Ejemplo',
    description: 'Descripción del recurso',
    mimeType: 'application/json'
  }
];
EOF

# Prompts
cat > "${SERVER_DIR}/src/prompts/example-prompts.ts" << EOF
export const examplePromptDefinitions = [
  {
    name: 'example_prompt',
    description: 'Prompt de ejemplo para demostración',
    arguments: [
      {
        name: 'param1',
        description: 'Parámetro del prompt',
        required: true
      }
    ]
  }
];

export class ExamplePrompts {
  static async generateExamplePrompt(param1: string) {
    return {
      name: 'Prompt de Ejemplo',
      description: 'Descripción del prompt generado',
      commands: [
        'echo "Ejemplo de comando"',
        \`echo "Parámetro: \${param1}"\`,
        'echo "Prompt completado"'
      ].join('\\n'),
      estimatedTime: '1 minuto',
      safetyLevel: 'Seguro - Solo ejemplo'
    };
  }
}
EOF

# Types
cat > "${SERVER_DIR}/src/types/index.ts" << EOF
// Tipos específicos del servidor

export interface ExampleConfig {
  maxConnections: number;
  timeout: number;
  enableLogging: boolean;
}

export interface ExampleResult {
  success: boolean;
  data?: any;
  message: string;
  timestamp: string;
}

export interface ExampleError extends Error {
  code: string;
  details?: any;
}
EOF

echo
echo "✅ Servidor MCP '${SERVER_NAME}' creado exitosamente!"
echo
echo "📁 Estructura creada en: ${SERVER_DIR}/"
echo "📝 Próximos pasos:"
echo "   1. cd ${SERVER_DIR}"
echo "   2. npm install"
echo "   3. Implementar herramientas en src/tools/"
echo "   4. Implementar recursos en src/resources/"
echo "   5. Implementar prompts en src/prompts/"
echo "   6. npm run build"
echo "   7. npm start"
echo
echo "📚 Documentación: ${SERVER_DIR}/docs/"
echo "🔧 Configuración: ${SERVER_DIR}/.env.example"
echo
echo "🎉 ¡Listo para desarrollar tu servidor MCP!"