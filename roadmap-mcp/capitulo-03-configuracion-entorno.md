# Capítulo 3: Configuración del Entorno de Desarrollo

## Requisitos Previos

### Software Necesario

1. **Node.js** (v18 o superior)
   ```bash
   # Verificar versión
   node --version
   
   # Instalar con nvm (recomendado)
   curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
   nvm install 18
   nvm use 18
   ```

2. **npm o yarn**
   ```bash
   # npm viene con Node.js
   npm --version
   
   # O instalar yarn
   npm install -g yarn
   ```

3. **TypeScript** (recomendado)
   ```bash
   npm install -g typescript
   tsc --version
   ```

4. **Editor de Código**
   - Visual Studio Code (recomendado)
   - WebStorm
   - Sublime Text
   - Vim/Neovim con plugins

### Herramientas de Desarrollo MCP

1. **MCP SDK**
   ```bash
   npm install @modelcontextprotocol/sdk
   ```

2. **Cliente MCP para Testing**
   ```bash
   npm install -g @modelcontextprotocol/inspector
   ```

## Estructura de Proyecto Recomendada

### TypeScript

```
mcp-server-project/
├── src/
│   ├── index.ts           # Punto de entrada principal
│   ├── server.ts          # Configuración del servidor
│   ├── handlers/          # Manejadores de solicitudes
│   │   ├── tools.ts
│   │   ├── resources.ts
│   │   └── prompts.ts
│   ├── tools/             # Implementación de herramientas
│   │   ├── calculator.ts
│   │   └── file-manager.ts
│   ├── types/             # Definiciones de tipos
│   │   └── index.ts
│   └── utils/             # Utilidades
│       ├── validation.ts
│       └── logger.ts
├── tests/                 # Pruebas
│   ├── unit/
│   └── integration/
├── dist/                  # Código compilado
├── package.json
├── tsconfig.json
├── .gitignore
├── .env.example
└── README.md
```

### JavaScript

```
mcp-server-project/
├── src/
│   ├── index.js           # Punto de entrada principal
│   ├── server.js          # Configuración del servidor
│   ├── handlers/          # Manejadores de solicitudes
│   ├── tools/             # Implementación de herramientas
│   └── utils/             # Utilidades
├── tests/                 # Pruebas
├── package.json
├── .gitignore
├── .env.example
└── README.md
```

## Inicialización del Proyecto

### 1. Crear el Proyecto

```bash
# Crear directorio
mkdir mi-servidor-mcp
cd mi-servidor-mcp

# Inicializar npm
npm init -y

# Inicializar TypeScript (si usas TS)
tsc --init
```

### 2. Configurar package.json

```json
{
  "name": "mi-servidor-mcp",
  "version": "1.0.0",
  "description": "Mi primer servidor MCP",
  "main": "dist/index.js",
  "type": "module",
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx watch src/index.ts",
    "test": "jest",
    "lint": "eslint src/**/*.ts",
    "format": "prettier --write src/**/*.ts"
  },
  "keywords": ["mcp", "model-context-protocol"],
  "author": "Tu Nombre",
  "license": "MIT",
  "dependencies": {
    "@modelcontextprotocol/sdk": "^1.0.0"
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
  }
}
```

### 3. Configurar TypeScript (tsconfig.json)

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
    "noFallthroughCasesInSwitch": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist", "tests"]
}
```

### 4. Configurar ESLint (.eslintrc.json)

```json
{
  "parser": "@typescript-eslint/parser",
  "extends": [
    "eslint:recommended",
    "plugin:@typescript-eslint/recommended"
  ],
  "parserOptions": {
    "ecmaVersion": 2022,
    "sourceType": "module"
  },
  "rules": {
    "no-console": "warn",
    "@typescript-eslint/no-explicit-any": "error",
    "@typescript-eslint/explicit-function-return-type": "warn"
  }
}
```

### 5. Configurar Prettier (.prettierrc)

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 80,
  "tabWidth": 2,
  "useTabs": false
}
```

### 6. Configurar Git (.gitignore)

```
# Dependencias
node_modules/

# Compilados
dist/
build/
*.js
*.js.map
*.d.ts

# Logs
logs/
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Environment
.env
.env.local
.env.*.local

# IDE
.vscode/
.idea/
*.swp
*.swo
.DS_Store

# Testing
coverage/
.nyc_output/

# Cache
.npm/
.eslintcache
```

## Configuración del Entorno de Desarrollo

### 1. Variables de Entorno (.env)

```bash
# Servidor
MCP_SERVER_PORT=3000
MCP_SERVER_HOST=localhost

# Logging
LOG_LEVEL=debug
LOG_FILE=mcp-server.log

# Seguridad
API_KEY=your-secret-key
ALLOWED_ORIGINS=http://localhost:*

# Features
ENABLE_FILE_ACCESS=true
ENABLE_NETWORK_ACCESS=false
MAX_REQUEST_SIZE=1mb
```

### 2. Script de Configuración (setup.js)

```javascript
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Crear directorios necesarios
const dirs = ['src', 'src/handlers', 'src/tools', 'src/types', 'src/utils', 'tests'];

dirs.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Creado: ${dir}`);
  }
});

// Copiar .env.example si no existe .env
if (!fs.existsSync('.env') && fs.existsSync('.env.example')) {
  fs.copyFileSync('.env.example', '.env');
  console.log('✅ Creado: .env desde .env.example');
}

console.log('🎉 Configuración completada!');
```

## Herramientas de Desarrollo

### 1. MCP Inspector

Herramienta para inspeccionar y depurar servidores MCP:

```bash
# Instalar globalmente
npm install -g @modelcontextprotocol/inspector

# Ejecutar
mcp-inspector --server ./dist/index.js
```

### 2. Cliente de Prueba

```typescript
// test-client.ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

async function testServer() {
  const transport = new StdioClientTransport({
    command: 'node',
    args: ['./dist/index.js'],
  });

  const client = new Client({
    name: 'test-client',
    version: '1.0.0',
  }, {
    capabilities: {}
  });

  await client.connect(transport);
  
  // Listar herramientas
  const tools = await client.listTools();
  console.log('Herramientas disponibles:', tools);
  
  await client.close();
}

testServer().catch(console.error);
```

### 3. Logger Personalizado

```typescript
// src/utils/logger.ts
export enum LogLevel {
  DEBUG = 0,
  INFO = 1,
  WARN = 2,
  ERROR = 3,
}

export class Logger {
  private level: LogLevel;

  constructor(level: LogLevel = LogLevel.INFO) {
    this.level = level;
  }

  debug(message: string, data?: any): void {
    if (this.level <= LogLevel.DEBUG) {
      console.log(`[DEBUG] ${message}`, data || '');
    }
  }

  info(message: string, data?: any): void {
    if (this.level <= LogLevel.INFO) {
      console.log(`[INFO] ${message}`, data || '');
    }
  }

  warn(message: string, data?: any): void {
    if (this.level <= LogLevel.WARN) {
      console.warn(`[WARN] ${message}`, data || '');
    }
  }

  error(message: string, error?: any): void {
    if (this.level <= LogLevel.ERROR) {
      console.error(`[ERROR] ${message}`, error || '');
    }
  }
}
```

## Configuración para Diferentes IDEs

### Visual Studio Code

```json
// .vscode/launch.json
{
  "version": "0.2.0",
  "configurations": [
    {
      "type": "node",
      "request": "launch",
      "name": "Debug MCP Server",
      "skipFiles": ["<node_internals>/**"],
      "program": "${workspaceFolder}/src/index.ts",
      "preLaunchTask": "tsc: build",
      "outFiles": ["${workspaceFolder}/dist/**/*.js"],
      "env": {
        "NODE_ENV": "development",
        "DEBUG": "mcp:*"
      }
    }
  ]
}
```

### WebStorm

1. Crear configuración de ejecución Node.js
2. Configurar el archivo principal: `dist/index.js`
3. Agregar variables de entorno desde `.env`
4. Habilitar mapas de origen para debugging

## Testing y Calidad de Código

### 1. Configurar Jest

```javascript
// jest.config.js
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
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
};
```

### 2. Scripts de CI/CD

```yaml
# .github/workflows/ci.yml
name: CI

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run lint
      - run: npm run test
      - run: npm run build
```

## Verificación de la Instalación

### Script de Verificación

```typescript
// verify-setup.ts
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';

async function verify() {
  console.log('🔍 Verificando configuración...\n');
  
  // Verificar Node.js
  console.log(`✅ Node.js: ${process.version}`);
  
  // Verificar TypeScript
  try {
    const ts = await import('typescript');
    console.log(`✅ TypeScript: ${ts.version}`);
  } catch {
    console.log('❌ TypeScript no encontrado');
  }
  
  // Verificar MCP SDK
  try {
    console.log('✅ MCP SDK instalado correctamente');
  } catch {
    console.log('❌ MCP SDK no encontrado');
  }
  
  // Crear servidor de prueba
  try {
    const server = new Server({
      name: 'test-server',
      version: '1.0.0',
    }, {
      capabilities: {
        tools: {},
      },
    });
    console.log('✅ Servidor MCP creado exitosamente');
  } catch (error) {
    console.log('❌ Error al crear servidor:', error);
  }
  
  console.log('\n🎉 ¡Configuración verificada!');
}

verify().catch(console.error);
```

## Próximo Capítulo

Con el entorno configurado, en el Capítulo 4 crearemos nuestro primer servidor MCP funcional, incluyendo:
- Estructura básica del servidor
- Manejo de inicialización
- Implementación de una herramienta simple
- Testing del servidor

---

**Ejercicios del Capítulo**:
1. Configura tu entorno siguiendo todos los pasos
2. Ejecuta el script de verificación
3. Crea un proyecto vacío con la estructura recomendada
4. Configura tu IDE preferido para desarrollo TypeScript