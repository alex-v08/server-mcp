# Capítulo 9: Integración con Clientes

## Configuración con Claude Desktop

### 1. Configuración Básica

```json
// Archivo de configuración: claude_desktop_config.json
// macOS: ~/Library/Application Support/Claude/claude_desktop_config.json
// Windows: %APPDATA%/Claude/claude_desktop_config.json

{
  "mcpServers": {
    "mi-servidor-mcp": {
      "command": "node",
      "args": ["/ruta/completa/a/mi-servidor/dist/index.js"],
      "env": {
        "NODE_ENV": "production",
        "DEBUG": "false"
      }
    },
    "servidor-desarrollo": {
      "command": "npm",
      "args": ["run", "start"],
      "cwd": "/ruta/a/mi/proyecto",
      "env": {
        "NODE_ENV": "development",
        "LOG_LEVEL": "debug"
      }
    }
  }
}
```

### 2. Configuración Avanzada con Variables de Entorno

```json
{
  "mcpServers": {
    "servidor-produccion": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/opt/mcp-servers/mi-servidor",
      "env": {
        "NODE_ENV": "production",
        "API_KEY": "${MCP_API_KEY}",
        "DATABASE_URL": "${MCP_DATABASE_URL}",
        "CACHE_SIZE": "100MB",
        "MAX_CONCURRENT_REQUESTS": "10",
        "ENABLE_METRICS": "true"
      },
      "timeout": 30000,
      "alwaysAllow": ["tools/calculate", "resources/read"]
    }
  },
  "globalSettings": {
    "logLevel": "info",
    "maxServerStartupTime": 60000,
    "enableAutoRestart": true
  }
}
```

### 3. Configuración Condicional

```typescript
// scripts/configure-claude.ts
import fs from 'fs';
import path from 'path';
import os from 'os';

interface ClaudeConfig {
  mcpServers: Record<string, ServerConfig>;
  globalSettings?: Record<string, any>;
}

interface ServerConfig {
  command: string;
  args: string[];
  cwd?: string;
  env?: Record<string, string>;
  timeout?: number;
  alwaysAllow?: string[];
}

export class ClaudeConfigManager {
  private configPath: string;
  
  constructor() {
    this.configPath = this.getConfigPath();
  }
  
  private getConfigPath(): string {
    const platform = os.platform();
    
    switch (platform) {
      case 'darwin': // macOS
        return path.join(os.homedir(), 'Library/Application Support/Claude/claude_desktop_config.json');
      case 'win32': // Windows
        return path.join(process.env.APPDATA || '', 'Claude/claude_desktop_config.json');
      default: // Linux y otros
        return path.join(os.homedir(), '.config/claude/claude_desktop_config.json');
    }
  }
  
  async loadConfig(): Promise<ClaudeConfig> {
    try {
      const configData = await fs.promises.readFile(this.configPath, 'utf8');
      return JSON.parse(configData);
    } catch (error) {
      return { mcpServers: {} };
    }
  }
  
  async saveConfig(config: ClaudeConfig): Promise<void> {
    const configDir = path.dirname(this.configPath);
    await fs.promises.mkdir(configDir, { recursive: true });
    
    const configData = JSON.stringify(config, null, 2);
    await fs.promises.writeFile(this.configPath, configData, 'utf8');
  }
  
  async addServer(name: string, serverConfig: ServerConfig): Promise<void> {
    const config = await this.loadConfig();
    config.mcpServers[name] = serverConfig;
    await this.saveConfig(config);
  }
  
  async removeServer(name: string): Promise<void> {
    const config = await this.loadConfig();
    delete config.mcpServers[name];
    await this.saveConfig(config);
  }
  
  async updateServerEnv(name: string, envVars: Record<string, string>): Promise<void> {
    const config = await this.loadConfig();
    if (config.mcpServers[name]) {
      config.mcpServers[name].env = {
        ...config.mcpServers[name].env,
        ...envVars,
      };
      await this.saveConfig(config);
    }
  }
  
  async enableDevelopmentMode(serverName: string, projectPath: string): Promise<void> {
    await this.addServer(`${serverName}-dev`, {
      command: 'tsx',
      args: ['watch', 'src/index.ts'],
      cwd: projectPath,
      env: {
        NODE_ENV: 'development',
        DEBUG: 'true',
        LOG_LEVEL: 'debug',
      },
      timeout: 60000,
    });
  }
}

// Script de instalación automática
async function installServer() {
  const configManager = new ClaudeConfigManager();
  
  const serverConfig: ServerConfig = {
    command: 'node',
    args: [path.resolve('./dist/index.js')],
    env: {
      NODE_ENV: 'production',
    },
  };
  
  await configManager.addServer('mi-servidor-mcp', serverConfig);
  console.log('✅ Servidor configurado en Claude Desktop');
  console.log('🔄 Reinicia Claude Desktop para aplicar los cambios');
}

// Ejecutar si es llamado directamente
if (require.main === module) {
  installServer().catch(console.error);
}
```

## Integración con VS Code

### 1. Extensión MCP para VS Code

```typescript
// src/vscode-extension/extension.ts
import * as vscode from 'vscode';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

export class MCPExtension {
  private client: Client | null = null;
  private context: vscode.ExtensionContext;
  private statusBarItem: vscode.StatusBarItem;
  
  constructor(context: vscode.ExtensionContext) {
    this.context = context;
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Right,
      100
    );
    this.init();
  }
  
  private async init() {
    // Registrar comandos
    this.context.subscriptions.push(
      vscode.commands.registerCommand('mcp.connect', () => this.connect()),
      vscode.commands.registerCommand('mcp.disconnect', () => this.disconnect()),
      vscode.commands.registerCommand('mcp.listTools', () => this.listTools()),
      vscode.commands.registerCommand('mcp.executePrompt', () => this.executePrompt())
    );
    
    // Mostrar status bar
    this.statusBarItem.text = "$(plug) MCP: Disconnected";
    this.statusBarItem.command = 'mcp.connect';
    this.statusBarItem.show();
    
    // Auto-conectar si hay configuración
    const config = vscode.workspace.getConfiguration('mcp');
    if (config.get('autoConnect')) {
      await this.connect();
    }
  }
  
  private async connect(): Promise<void> {
    try {
      const config = vscode.workspace.getConfiguration('mcp');
      const serverCommand = config.get<string>('serverCommand');
      const serverArgs = config.get<string[]>('serverArgs', []);
      
      if (!serverCommand) {
        const command = await vscode.window.showInputBox({
          prompt: 'Comando del servidor MCP',
          value: 'node ./dist/index.js',
        });
        
        if (!command) return;
        
        await config.update('serverCommand', command, vscode.ConfigurationTarget.Workspace);
      }
      
      const transport = new StdioClientTransport({
        command: serverCommand!,
        args: serverArgs,
      });
      
      this.client = new Client({
        name: 'vscode-mcp-client',
        version: '1.0.0',
      }, {
        capabilities: {
          roots: { listChanged: true },
          sampling: {},
        },
      });
      
      await this.client.connect(transport);
      
      this.statusBarItem.text = "$(check) MCP: Connected";
      this.statusBarItem.command = 'mcp.disconnect';
      
      vscode.window.showInformationMessage('Conectado al servidor MCP');
      
      // Configurar workspace roots
      await this.setupWorkspaceRoots();
      
    } catch (error) {
      this.statusBarItem.text = "$(error) MCP: Error";
      vscode.window.showErrorMessage(`Error conectando MCP: ${error.message}`);
    }
  }
  
  private async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
    }
    
    this.statusBarItem.text = "$(plug) MCP: Disconnected";
    this.statusBarItem.command = 'mcp.connect';
    
    vscode.window.showInformationMessage('Desconectado del servidor MCP');
  }
  
  private async setupWorkspaceRoots(): Promise<void> {
    if (!this.client) return;
    
    const workspaceFolders = vscode.workspace.workspaceFolders;
    if (!workspaceFolders) return;
    
    for (const folder of workspaceFolders) {
      try {
        await this.client.request({
          method: 'roots/add',
          params: {
            uri: folder.uri.fsPath,
            name: folder.name,
          },
        });
      } catch (error) {
        console.error(`Error adding root ${folder.name}:`, error);
      }
    }
  }
  
  private async listTools(): Promise<void> {
    if (!this.client) {
      vscode.window.showWarningMessage('No conectado al servidor MCP');
      return;
    }
    
    try {
      const result = await this.client.listTools();
      
      const items = result.tools.map(tool => ({
        label: tool.name,
        description: tool.description,
        detail: `Herramienta MCP`,
      }));
      
      const selected = await vscode.window.showQuickPick(items, {
        placeHolder: 'Selecciona una herramienta para ejecutar',
      });
      
      if (selected) {
        await this.executeTool(selected.label);
      }
    } catch (error) {
      vscode.window.showErrorMessage(`Error listando herramientas: ${error.message}`);
    }
  }
  
  private async executeTool(toolName: string): Promise<void> {
    if (!this.client) return;
    
    try {
      // Obtener detalles de la herramienta
      const tools = await this.client.listTools();
      const tool = tools.tools.find(t => t.name === toolName);
      
      if (!tool) {
        vscode.window.showErrorMessage('Herramienta no encontrada');
        return;
      }
      
      // Solicitar parámetros al usuario
      const params = await this.promptForToolParameters(tool);
      
      if (params === undefined) return; // Usuario canceló
      
      // Ejecutar herramienta
      const result = await this.client.callTool(toolName, params);
      
      // Mostrar resultado
      await this.showToolResult(toolName, result);
      
    } catch (error) {
      vscode.window.showErrorMessage(`Error ejecutando herramienta: ${error.message}`);
    }
  }
  
  private async promptForToolParameters(tool: any): Promise<any> {
    const schema = tool.inputSchema;
    const params: any = {};
    
    if (schema.properties) {
      for (const [key, prop] of Object.entries(schema.properties as any)) {
        const isRequired = schema.required?.includes(key);
        const value = await vscode.window.showInputBox({
          prompt: `${key}${isRequired ? ' (requerido)' : ''}`,
          placeHolder: prop.description || `Valor para ${key}`,
        });
        
        if (isRequired && !value) {
          vscode.window.showErrorMessage(`Parámetro requerido: ${key}`);
          return undefined;
        }
        
        if (value) {
          // Convertir tipo si es necesario
          if (prop.type === 'number') {
            params[key] = parseFloat(value);
          } else if (prop.type === 'boolean') {
            params[key] = value.toLowerCase() === 'true';
          } else {
            params[key] = value;
          }
        }
      }
    }
    
    return params;
  }
  
  private async showToolResult(toolName: string, result: any): Promise<void> {
    const panel = vscode.window.createWebviewPanel(
      'mcpToolResult',
      `Resultado: ${toolName}`,
      vscode.ViewColumn.One,
      {
        enableScripts: true,
      }
    );
    
    panel.webview.html = this.getResultHtml(toolName, result);
  }
  
  private getResultHtml(toolName: string, result: any): string {
    return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Resultado MCP</title>
      <style>
        body { font-family: 'Segoe UI', sans-serif; padding: 20px; }
        .header { border-bottom: 1px solid #ccc; padding-bottom: 10px; }
        .content { margin-top: 20px; }
        pre { background: #f5f5f5; padding: 15px; border-radius: 5px; overflow: auto; }
        .error { color: red; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Resultado: ${toolName}</h1>
      </div>
      <div class="content">
        ${result.isError ? 
          `<div class="error">Error: ${result.content[0]?.text || 'Error desconocido'}</div>` :
          `<pre>${JSON.stringify(result, null, 2)}</pre>`
        }
      </div>
    </body>
    </html>`;
  }
  
  dispose() {
    this.statusBarItem.dispose();
    if (this.client) {
      this.client.close();
    }
  }
}

// Activación de la extensión
export function activate(context: vscode.ExtensionContext) {
  const extension = new MCPExtension(context);
  context.subscriptions.push(extension);
}
```

### 2. Configuración de la Extensión

```json
// package.json de la extensión
{
  "name": "mcp-integration",
  "displayName": "MCP Integration",
  "description": "Integración con servidores Model Context Protocol",
  "version": "1.0.0",
  "engines": {
    "vscode": "^1.80.0"
  },
  "categories": ["Other"],
  "activationEvents": [
    "onStartupFinished"
  ],
  "main": "./dist/extension.js",
  "contributes": {
    "commands": [
      {
        "command": "mcp.connect",
        "title": "Conectar al Servidor MCP"
      },
      {
        "command": "mcp.disconnect", 
        "title": "Desconectar del Servidor MCP"
      },
      {
        "command": "mcp.listTools",
        "title": "Listar Herramientas MCP"
      }
    ],
    "configuration": {
      "title": "MCP Integration",
      "properties": {
        "mcp.serverCommand": {
          "type": "string",
          "description": "Comando para ejecutar el servidor MCP"
        },
        "mcp.serverArgs": {
          "type": "array",
          "items": {
            "type": "string"
          },
          "description": "Argumentos para el servidor MCP"
        },
        "mcp.autoConnect": {
          "type": "boolean",
          "default": false,
          "description": "Conectar automáticamente al abrir el workspace"
        }
      }
    }
  }
}
```

## Integración con Otros Clientes

### 1. Cliente Web Personalizado

```typescript
// src/web-client/mcp-web-client.ts
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { HttpClientTransport } from '@modelcontextprotocol/sdk/client/http.js';

export class MCPWebClient {
  private client: Client | null = null;
  private transport: HttpClientTransport | null = null;
  
  async connect(serverUrl: string, authToken?: string): Promise<void> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }
    
    this.transport = new HttpClientTransport({
      url: serverUrl,
      headers,
    });
    
    this.client = new Client({
      name: 'web-mcp-client',
      version: '1.0.0',
    }, {
      capabilities: {
        roots: { listChanged: true },
        sampling: {},
      },
    });
    
    await this.client.connect(this.transport);
  }
  
  async listResources(): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.listResources();
  }
  
  async readResource(uri: string): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.readResource(uri);
  }
  
  async listTools(): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.listTools();
  }
  
  async callTool(name: string, params: any): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.callTool(name, params);
  }
  
  async listPrompts(): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.listPrompts();
  }
  
  async getPrompt(name: string, args: any): Promise<any> {
    if (!this.client) throw new Error('Cliente no conectado');
    return await this.client.getPrompt(name, args);
  }
  
  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.transport = null;
    }
  }
}

// Interfaz web
export class MCPWebInterface {
  private client: MCPWebClient;
  private container: HTMLElement;
  
  constructor(containerId: string) {
    this.client = new MCPWebClient();
    const element = document.getElementById(containerId);
    if (!element) throw new Error(`Elemento no encontrado: ${containerId}`);
    this.container = element;
    this.init();
  }
  
  private init(): void {
    this.container.innerHTML = `
      <div class="mcp-interface">
        <div class="connection-panel">
          <input type="text" id="server-url" placeholder="URL del servidor MCP" value="http://localhost:3000/mcp">
          <input type="text" id="auth-token" placeholder="Token de autenticación (opcional)">
          <button id="connect-btn">Conectar</button>
          <button id="disconnect-btn" disabled>Desconectar</button>
        </div>
        
        <div class="status-panel">
          <span id="connection-status">Desconectado</span>
        </div>
        
        <div class="tabs">
          <button class="tab-btn active" data-tab="tools">Herramientas</button>
          <button class="tab-btn" data-tab="resources">Recursos</button>
          <button class="tab-btn" data-tab="prompts">Prompts</button>
        </div>
        
        <div class="tab-content">
          <div id="tools-tab" class="tab-panel active">
            <button id="list-tools">Listar Herramientas</button>
            <div id="tools-list"></div>
          </div>
          
          <div id="resources-tab" class="tab-panel">
            <button id="list-resources">Listar Recursos</button>
            <div id="resources-list"></div>
          </div>
          
          <div id="prompts-tab" class="tab-panel">
            <button id="list-prompts">Listar Prompts</button>
            <div id="prompts-list"></div>
          </div>
        </div>
        
        <div class="output-panel">
          <h3>Salida</h3>
          <pre id="output"></pre>
        </div>
      </div>
    `;
    
    this.bindEvents();
  }
  
  private bindEvents(): void {
    // Conexión
    document.getElementById('connect-btn')?.addEventListener('click', () => this.connect());
    document.getElementById('disconnect-btn')?.addEventListener('click', () => this.disconnect());
    
    // Tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        this.switchTab(target.dataset.tab!);
      });
    });
    
    // Acciones
    document.getElementById('list-tools')?.addEventListener('click', () => this.listTools());
    document.getElementById('list-resources')?.addEventListener('click', () => this.listResources());
    document.getElementById('list-prompts')?.addEventListener('click', () => this.listPrompts());
  }
  
  private async connect(): Promise<void> {
    const serverUrl = (document.getElementById('server-url') as HTMLInputElement).value;
    const authToken = (document.getElementById('auth-token') as HTMLInputElement).value || undefined;
    
    try {
      await this.client.connect(serverUrl, authToken);
      this.setConnectionStatus('Conectado', true);
    } catch (error) {
      this.setConnectionStatus(`Error: ${error.message}`, false);
      this.log(`Error conectando: ${error.message}`);
    }
  }
  
  private async disconnect(): Promise<void> {
    await this.client.disconnect();
    this.setConnectionStatus('Desconectado', false);
  }
  
  private setConnectionStatus(status: string, connected: boolean): void {
    const statusEl = document.getElementById('connection-status');
    const connectBtn = document.getElementById('connect-btn') as HTMLButtonElement;
    const disconnectBtn = document.getElementById('disconnect-btn') as HTMLButtonElement;
    
    if (statusEl) statusEl.textContent = status;
    connectBtn.disabled = connected;
    disconnectBtn.disabled = !connected;
  }
  
  private switchTab(tabName: string): void {
    // Ocultar todas las tabs
    document.querySelectorAll('.tab-panel').forEach(panel => {
      panel.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.remove('active');
    });
    
    // Mostrar tab seleccionada
    document.getElementById(`${tabName}-tab`)?.classList.add('active');
    document.querySelector(`[data-tab="${tabName}"]`)?.classList.add('active');
  }
  
  private async listTools(): Promise<void> {
    try {
      const result = await this.client.listTools();
      this.displayTools(result.tools);
      this.log('Herramientas listadas exitosamente');
    } catch (error) {
      this.log(`Error listando herramientas: ${error.message}`);
    }
  }
  
  private displayTools(tools: any[]): void {
    const container = document.getElementById('tools-list');
    if (!container) return;
    
    container.innerHTML = tools.map(tool => `
      <div class="tool-item">
        <h4>${tool.name}</h4>
        <p>${tool.description || 'Sin descripción'}</p>
        <button onclick="this.executeTool('${tool.name}')">Ejecutar</button>
      </div>
    `).join('');
  }
  
  private log(message: string): void {
    const output = document.getElementById('output');
    if (output) {
      output.textContent += `[${new Date().toLocaleTimeString()}] ${message}\\n`;
      output.scrollTop = output.scrollHeight;
    }
  }
}
```

## Deployment y Distribución

### 1. Containerización con Docker

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

# Copiar archivos de dependencias
COPY package*.json ./
RUN npm ci --only=production

# Copiar código fuente
COPY dist/ ./dist/
COPY src/ ./src/

# Configurar usuario no-root
RUN addgroup -g 1001 -S mcpuser && \\
    adduser -S mcpuser -u 1001
USER mcpuser

# Exponer puerto (si usas HTTP transport)
EXPOSE 3000

# Comando de inicio
CMD ["node", "dist/index.js"]
```

```yaml
# docker-compose.yml
version: '3.8'

services:
  mcp-server:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - LOG_LEVEL=info
      - DATABASE_URL=postgresql://user:pass@db:5432/mcpdb
    volumes:
      - ./data:/app/data:ro
    depends_on:
      - db
    restart: unless-stopped
    
  db:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: mcpdb
      POSTGRES_USER: user
      POSTGRES_PASSWORD: pass
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

### 2. Empaquetado para Distribución

```typescript
// scripts/package.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import archiver from 'archiver';

const execAsync = promisify(exec);

export class ServerPackager {
  private projectDir: string;
  private distDir: string;
  
  constructor(projectDir: string) {
    this.projectDir = projectDir;
    this.distDir = path.join(projectDir, 'dist-package');
  }
  
  async packageServer(): Promise<string> {
    console.log('🔨 Construyendo proyecto...');
    await this.build();
    
    console.log('📦 Creando paquete...');
    await this.createPackage();
    
    console.log('🗜️ Comprimiendo...');
    const archivePath = await this.createArchive();
    
    console.log(`✅ Paquete creado: ${archivePath}`);
    return archivePath;
  }
  
  private async build(): Promise<void> {
    await execAsync('npm run build', { cwd: this.projectDir });
  }
  
  private async createPackage(): Promise<void> {
    // Limpiar directorio de distribución
    await fs.rmdir(this.distDir, { recursive: true }).catch(() => {});
    await fs.mkdir(this.distDir, { recursive: true });
    
    // Copiar archivos compilados
    await this.copyDirectory(
      path.join(this.projectDir, 'dist'),
      path.join(this.distDir, 'dist')
    );
    
    // Copiar package.json modificado
    await this.createPackageJson();
    
    // Copiar archivos necesarios
    const filesToCopy = ['README.md', 'LICENSE', '.env.example'];
    for (const file of filesToCopy) {
      const srcPath = path.join(this.projectDir, file);
      const destPath = path.join(this.distDir, file);
      
      try {
        await fs.copyFile(srcPath, destPath);
      } catch (error) {
        console.warn(`Archivo opcional no encontrado: ${file}`);
      }
    }
    
    // Crear script de instalación
    await this.createInstallScript();
  }
  
  private async createPackageJson(): Promise<void> {
    const originalPkg = JSON.parse(
      await fs.readFile(path.join(this.projectDir, 'package.json'), 'utf8')
    );
    
    const packagedPkg = {
      name: originalPkg.name,
      version: originalPkg.version,
      description: originalPkg.description,
      main: 'dist/index.js',
      bin: originalPkg.bin,
      scripts: {
        start: 'node dist/index.js',
        install: 'npm install --production',
      },
      dependencies: originalPkg.dependencies,
      engines: originalPkg.engines,
      keywords: originalPkg.keywords,
      author: originalPkg.author,
      license: originalPkg.license,
    };
    
    await fs.writeFile(
      path.join(this.distDir, 'package.json'),
      JSON.stringify(packagedPkg, null, 2)
    );
  }
  
  private async createInstallScript(): Promise<void> {
    const installScript = `#!/bin/bash
set -e

echo "🚀 Instalando servidor MCP..."

# Instalar dependencias
npm install --production

# Crear archivo de configuración si no existe
if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "📝 Archivo .env creado. Por favor, configúralo antes de ejecutar."
fi

echo "✅ Instalación completada"
echo ""
echo "Para configurar en Claude Desktop, añade esto a tu configuración:"
echo "{"
echo "  \\"mcpServers\\": {"
echo "    \\"${originalPkg.name}\\": {"
echo "      \\"command\\": \\"node\\","
echo "      \\"args\\": [\\"$(pwd)/dist/index.js\\"]"
echo "    }"
echo "  }"
echo "}"
`;
    
    await fs.writeFile(path.join(this.distDir, 'install.sh'), installScript);
    await fs.chmod(path.join(this.distDir, 'install.sh'), '755');
    
    // Script para Windows
    const installBat = `@echo off
echo 🚀 Instalando servidor MCP...

npm install --production

if not exist ".env" (
  copy .env.example .env
  echo 📝 Archivo .env creado. Por favor, configúralo antes de ejecutar.
)

echo ✅ Instalación completada
echo.
echo Para configurar en Claude Desktop, añade esto a tu configuración:
echo {
echo   "mcpServers": {
echo     "${originalPkg.name}": {
echo       "command": "node",
echo       "args": ["%cd%\\dist\\index.js"]
echo     }
echo   }
echo }
pause
`;
    
    await fs.writeFile(path.join(this.distDir, 'install.bat'), installBat);
  }
  
  private async createArchive(): Promise<string> {
    const originalPkg = JSON.parse(
      await fs.readFile(path.join(this.projectDir, 'package.json'), 'utf8')
    );
    
    const archiveName = `${originalPkg.name}-${originalPkg.version}.zip`;
    const archivePath = path.join(this.projectDir, archiveName);
    
    const output = fs.createWriteStream(archivePath);
    const archive = archiver('zip', { zlib: { level: 9 } });
    
    return new Promise((resolve, reject) => {
      output.on('close', () => resolve(archivePath));
      archive.on('error', reject);
      
      archive.pipe(output);
      archive.directory(this.distDir, false);
      archive.finalize();
    });
  }
  
  private async copyDirectory(src: string, dest: string): Promise<void> {
    await fs.mkdir(dest, { recursive: true });
    const entries = await fs.readdir(src, { withFileTypes: true });
    
    for (const entry of entries) {
      const srcPath = path.join(src, entry.name);
      const destPath = path.join(dest, entry.name);
      
      if (entry.isDirectory()) {
        await this.copyDirectory(srcPath, destPath);
      } else {
        await fs.copyFile(srcPath, destPath);
      }
    }
  }
}

// Script CLI
if (require.main === module) {
  const packager = new ServerPackager(process.cwd());
  packager.packageServer().catch(console.error);
}
```

## Testing de Integraciones

### 1. Tests End-to-End

```typescript
// tests/integration/claude-integration.test.ts
import { spawn, ChildProcess } from 'child_process';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

describe('Claude Desktop Integration', () => {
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
  
  test('should connect successfully', async () => {
    expect(client).toBeDefined();
  });
  
  test('should list tools', async () => {
    const result = await client.listTools();
    expect(result.tools).toBeDefined();
    expect(Array.isArray(result.tools)).toBe(true);
  });
  
  test('should execute tools', async () => {
    const tools = await client.listTools();
    
    if (tools.tools.length > 0) {
      const firstTool = tools.tools[0];
      
      // Crear parámetros de prueba básicos
      const testParams = this.createTestParams(firstTool);
      
      const result = await client.callTool(firstTool.name, testParams);
      expect(result).toBeDefined();
    }
  });
  
  private createTestParams(tool: any): any {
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
            default:
              params[key] = 'test';
          }
        }
      }
    }
    
    return params;
  }
});
```

## Debugging de Integraciones

### 1. Herramientas de Debugging

```typescript
// src/debug/integration-debugger.ts
export class IntegrationDebugger {
  private logs: Array<{
    timestamp: Date;
    type: 'request' | 'response' | 'error';
    data: any;
  }> = [];
  
  logRequest(method: string, params: any): void {
    this.logs.push({
      timestamp: new Date(),
      type: 'request',
      data: { method, params },
    });
  }
  
  logResponse(id: any, result: any): void {
    this.logs.push({
      timestamp: new Date(),
      type: 'response',
      data: { id, result },
    });
  }
  
  logError(error: any): void {
    this.logs.push({
      timestamp: new Date(),
      type: 'error',
      data: error,
    });
  }
  
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }
  
  saveLogs(filename: string): void {
    const fs = require('fs');
    fs.writeFileSync(filename, this.exportLogs());
  }
  
  analyzeLogs(): {
    totalRequests: number;
    successfulRequests: number;
    errors: number;
    averageResponseTime: number;
    commonErrors: Record<string, number>;
  } {
    const requests = this.logs.filter(log => log.type === 'request');
    const responses = this.logs.filter(log => log.type === 'response');
    const errors = this.logs.filter(log => log.type === 'error');
    
    const errorCounts: Record<string, number> = {};
    errors.forEach(error => {
      const message = error.data.message || 'Unknown error';
      errorCounts[message] = (errorCounts[message] || 0) + 1;
    });
    
    return {
      totalRequests: requests.length,
      successfulRequests: responses.length,
      errors: errors.length,
      averageResponseTime: 0, // Calcular basándose en timestamps
      commonErrors: errorCounts,
    };
  }
}
```

## Próximo Capítulo

En el Capítulo 10, cubriremos las mejores prácticas y patrones para desarrollo de servidores MCP:
- Patrones de diseño recomendados
- Optimización de rendimiento
- Seguridad avanzada
- Monitoreo y observabilidad
- Deployment en producción
- Mantenimiento y updates

---

**Integraciones Cubiertas**:
- ✅ Configuración con Claude Desktop
- ✅ Extensión para VS Code
- ✅ Cliente web personalizado
- ✅ Containerización y deployment
- ✅ Empaquetado para distribución
- ✅ Testing de integraciones
- ✅ Herramientas de debugging