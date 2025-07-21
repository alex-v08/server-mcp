# 📦 Instalación y Configuración

> **Guía completa para instalar y configurar el SSH MCP Server**

## 🎯 Requisitos Previos

### Sistema Operativo
- ✅ **Linux** (Ubuntu 20.04+, CentOS 8+, etc.)
- ✅ **macOS** (10.15+)
- ✅ **Windows** (con WSL2 recomendado)

### Software Requerido
- **Node.js** >= 18.0.0
- **npm** >= 8.0.0
- **Git** para clonado del repositorio
- **Claude Code** para usar el servidor MCP

## 🚀 Instalación Paso a Paso

### 1. Clonar el Repositorio

```bash
# Clonar el proyecto
git clone <repository-url>
cd ssh-mcp-server

# Verificar la estructura
ls -la
```

### 2. Instalar Dependencias

```bash
# Instalar dependencias de producción y desarrollo
npm install

# Verificar instalación
npm list --depth=0
```

> [!info] Dependencias Principales
> - `@modelcontextprotocol/sdk` - SDK para MCP
> - `ssh2` - Cliente SSH para Node.js
> - `zod` - Validación de esquemas
> - `node-forge` - Utilidades criptográficas

### 3. Configuración de Variables de Entorno

```bash
# Copiar archivo de ejemplo
cp .env.example .env

# Editar configuración
nano .env  # o vim .env
```

#### Configuración Base (.env)

```bash
# Configuración de Seguridad
MAX_CONNECTIONS=5
CONNECTION_TIMEOUT=30000
COMMAND_TIMEOUT=60000
MAX_REQUESTS_PER_MINUTE=60

# Configuración de Auditoría
ENABLE_AUDIT_LOG=true
AUDIT_LOG_FILE=ssh-audit.log

# Configuración de Logs
LOG_LEVEL=info
LOG_FORMAT=json

# Configuración de Paths Permitidos (opcional)
ALLOWED_PATHS=/home,/var/log,/etc,/opt,/usr,/tmp

# Configuración de Comandos Adicionales (opcional)
ADDITIONAL_COMMANDS=docker,kubectl,systemctl
```

### 4. Compilar TypeScript

```bash
# Compilar código TypeScript
npm run build

# Verificar compilación
ls -la dist/
```

### 5. Configurar Claude Code

#### Método 1: Configuración Global

Edita tu archivo de configuración de Claude Code:

**Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Linux**: `~/.config/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "ssh-admin": {
      "command": "node",
      "args": ["/ruta/completa/a/ssh-mcp-server/dist/index.js"],
      "env": {
        "ENABLE_AUDIT_LOG": "true",
        "MAX_CONNECTIONS": "5",
        "LOG_LEVEL": "info"
      }
    }
  }
}
```

#### Método 2: Configuración por Proyecto

Crea un archivo `claude_config.json` en tu proyecto:

```json
{
  "mcpServers": {
    "ssh-local": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/ruta/a/ssh-mcp-server",
      "env": {
        "ENABLE_AUDIT_LOG": "true"
      }
    }
  }
}
```

## ⚙️ Configuración Avanzada

### Personalizar Comandos Permitidos

Edita `src/utils/security.ts`:

```typescript
// Añadir comandos personalizados
allowedCommands: [
  // Comandos básicos existentes...
  'docker', 'kubectl', 'helm',  // Herramientas de contenedores
  'git', 'npm', 'yarn',        // Herramientas de desarrollo
  'nginx', 'apache2',          // Servidores web
]
```

### Configurar Paths Seguros

```typescript
// Paths permitidos personalizados
allowedPaths: [
  '/home', '/var/log', '/etc', '/opt',
  '/var/www',                    // Documentos web
  '/opt/applications',           // Aplicaciones personalizadas
  '/data',                       // Directorio de datos
]
```

### Configuración de Auditoría Avanzada

```bash
# Variables adicionales para auditoría
AUDIT_LOG_MAX_SIZE=100MB
AUDIT_LOG_ROTATION=daily
AUDIT_LOG_RETENTION=30
AUDIT_REMOTE_ENDPOINT=https://logs.empresa.com/api
```

## 🧪 Verificar Instalación

### 1. Test Básico

```bash
# Ejecutar el servidor en modo test
npm run test:connection

# Verificar que no hay errores
echo $?  # Debe retornar 0
```

### 2. Test de Claude Code

1. Abrir Claude Code
2. Verificar que aparece "ssh-admin" en la lista de servidores MCP
3. Probar comando básico:

```
Por favor, lista las herramientas SSH disponibles
```

### 3. Test de Conexión SSH

```
Conectar a mi servidor SSH:
- Host: 192.168.1.100
- Usuario: admin
- Puerto: 22
- Usar clave SSH
```

## 🔧 Scripts NPM Disponibles

```bash
# Desarrollo
npm run dev          # Ejecutar en modo desarrollo
npm run build        # Compilar TypeScript
npm run watch        # Compilar y observar cambios

# Testing
npm test             # Ejecutar tests
npm run test:watch   # Tests en modo observación
npm run test:coverage # Tests con cobertura

# Calidad de código
npm run lint         # Verificar estilo de código
npm run lint:fix     # Corregir problemas de estilo
npm run format       # Formatear código

# Producción
npm start            # Ejecutar servidor compilado
npm run clean        # Limpiar archivos compilados
```

## 🐛 Solución de Problemas

### Error: "Cannot find module"

```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Error: "Permission denied"

```bash
# Verificar permisos de archivos
chmod +x dist/index.js

# En sistemas Unix, puede requerir sudo
sudo npm install -g typescript
```

### Error: "Port already in use"

```bash
# Verificar procesos usando el puerto
lsof -i :3000  # o el puerto que uses

# Matar proceso si es necesario
kill -9 <PID>
```

### Error de Configuración SSH

> [!warning] Configuración SSH
> Asegúrate de que:
> - El servidor SSH remoto esté corriendo
> - Las credenciales sean correctas
> - No haya restricciones de firewall
> - El formato de la clave SSH sea correcto

## 📁 Estructura de Archivos Post-Instalación

```
ssh-mcp-server/
├── dist/                 # Código compilado
│   ├── index.js         # Servidor principal
│   ├── tools/           # Herramientas SSH
│   ├── utils/           # Utilidades
│   └── resources/       # Recursos MCP
├── src/                 # Código fuente TypeScript
├── docs/                # Documentación Obsidian
├── logs/                # Logs del sistema
│   └── ssh-audit.log   # Log de auditoría
├── .env                 # Variables de entorno
├── package.json         # Configuración NPM
└── tsconfig.json       # Configuración TypeScript
```

## 🔗 Siguientes Pasos

1. [[🔐 Autenticación SSH]] - Configurar credenciales SSH
2. [[🚀 Primeros Pasos]] - Tu primera conexión
3. [[🛠️ Herramientas Disponibles]] - Explorar herramientas
4. [[🔐 Capa de Seguridad]] - Entender la seguridad

## 🏷️ Tags

#instalacion #configuracion #setup #mcp #ssh #claude-code

---

> [!success] ¡Instalación Completa!
> Tu servidor SSH MCP está listo. Continúa con [[🚀 Primeros Pasos]] para comenzar a usarlo.