# 🔐 Guía Completa de Configuración de Seguridad - Servidores MCP

## 📋 Índice
- [¿Qué es MCP?](#qué-es-mcp)
- [Configuración de GitHub Token](#configuración-de-github-token)
- [Configuración SSH](#configuración-ssh)
- [Variables de Entorno](#variables-de-entorno)
- [Instalación y Configuración](#instalación-y-configuración)
- [Seguridad y Mejores Prácticas](#seguridad-y-mejores-prácticas)
- [Troubleshooting](#troubleshooting)

---

## 🤖 ¿Qué es MCP?

**Model Context Protocol (MCP)** es un protocolo estándar que permite a modelos de lenguaje (como Claude) interactuar de forma segura con sistemas externos, herramientas y fuentes de datos. Piensa en MCP como un "puente" que conecta la inteligencia artificial con tu infraestructura.

### 🎯 Casos de Uso Principales

1. **Administración de Servidores**: Gestión remota via SSH
2. **Desarrollo de Software**: Integración con GitHub, Git, APIs
3. **Automatización**: Scripts, deployments, monitoreo
4. **Bases de Datos**: Consultas y administración
5. **DevOps**: Gestión de contenedores, CI/CD

### 🏗️ Arquitectura MCP

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│                 │    │                 │    │                 │
│  Claude Client  │◄──►│   MCP Server    │◄──►│  Your Systems   │
│   (Frontend)    │    │   (This Repo)   │    │   (SSH, APIs)   │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

---

## 🐙 Configuración de GitHub Token

### 🎫 ¿Qué es un GitHub Token?

Un **Personal Access Token (PAT)** es una clave de autenticación que permite acceso programático a tu cuenta de GitHub. Es más seguro que usar contraseñas porque:

- ✅ Puede tener permisos específicos (scopes)
- ✅ Se puede revocar independientemente
- ✅ Tiene fecha de expiración
- ✅ Se puede regenerar fácilmente

### 📝 Paso a Paso: Crear GitHub Token

#### Opción 1: Fine-grained Token (Recomendado)

1. **Ir a GitHub Settings**
   ```
   https://github.com/settings/personal-access-tokens/new
   ```

2. **Configurar el Token**
   - **Token name**: `MCP Server - [Tu Nombre]`
   - **Expiration**: `90 days` (recomendado)
   - **Resource owner**: Tu cuenta o organización
   - **Repository access**: 
     - `Selected repositories` (más seguro)
     - o `All repositories` (si necesitas acceso completo)

3. **Permisos Necesarios (Repository permissions)**
   ```
   ✅ Actions: Read
   ✅ Contents: Write
   ✅ Issues: Write
   ✅ Metadata: Read
   ✅ Pull requests: Write
   ✅ Repository security advisories: Read
   ```

4. **Permisos de Cuenta (Account permissions)**
   ```
   ✅ Git SSH keys: Read
   ✅ GPG keys: Read
   ✅ Profile: Read
   ```

5. **Generar y Copiar**
   - Click **"Generate token"**
   - **⚠️ IMPORTANTE**: Copia el token inmediatamente
   - Formato: `github_pat_11XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`

#### Opción 2: Classic Token

1. **Ir a Settings**
   ```
   https://github.com/settings/tokens
   ```

2. **Generate new token (classic)**

3. **Configurar Scopes**
   ```
   ✅ repo (Full control of private repositories)
   ✅ workflow (Update GitHub Action workflows)
   ✅ write:packages (Write packages to GitHub Package Registry)
   ✅ delete:packages (Delete packages from GitHub Package Registry)
   ✅ admin:org (Full control of orgs and teams)
   ✅ admin:public_key (Full control of user public keys)
   ✅ admin:repo_hook (Full control of repository hooks)
   ✅ admin:org_hook (Full control of organization hooks)
   ✅ gist (Create gists)
   ✅ notifications (Access notifications)
   ✅ user (Update ALL user data)
   ✅ delete_repo (Delete repositories)
   ✅ admin:enterprise (Full control of enterprises)
   ```

4. **Generar Token**
   - Formato: `ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### 🔒 Almacenamiento Seguro del Token

**❌ NUNCA hagas esto:**
```json
{
  "GITHUB_TOKEN": "ghp_1234567890abcdef..."  // ¡MAL!
}
```

**✅ Forma correcta:**
```bash
# En tu archivo .env
GITHUB_TOKEN=ghp_1234567890abcdef...
```

---

## 🔐 Configuración SSH

### 🗝️ Tipos de Autenticación SSH

#### Opción 1: Autenticación por Clave (Recomendado)

1. **Generar Par de Claves**
   ```bash
   # RSA (tradicional)
   ssh-keygen -t rsa -b 4096 -C "tu-email@ejemplo.com"
   
   # Ed25519 (más moderno y seguro)
   ssh-keygen -t ed25519 -C "tu-email@ejemplo.com"
   ```

2. **Ubicación de Claves**
   ```
   ~/.ssh/id_rsa      (clave privada)
   ~/.ssh/id_rsa.pub  (clave pública)
   ```

3. **Instalar Clave Pública en Servidor**
   ```bash
   # Copiar clave al servidor remoto
   ssh-copy-id usuario@servidor.com
   
   # O manualmente
   cat ~/.ssh/id_rsa.pub | ssh usuario@servidor.com "cat >> ~/.ssh/authorized_keys"
   ```

#### Opción 2: Autenticación por Contraseña

⚠️ **Menos seguro, usar solo para pruebas**

### 🛡️ Configuración Avanzada SSH

#### Archivo ~/.ssh/config

```ssh
# Configuración para servidor de producción
Host produccion
    HostName 192.168.1.100
    User admin
    Port 22
    IdentityFile ~/.ssh/id_rsa
    StrictHostKeyChecking yes
    UserKnownHostsFile ~/.ssh/known_hosts

# Configuración para servidor de desarrollo
Host desarrollo
    HostName dev.empresa.com
    User developer
    Port 2222
    IdentityFile ~/.ssh/id_ed25519
    ForwardAgent yes
```

#### Permisos Correctos

```bash
chmod 700 ~/.ssh
chmod 600 ~/.ssh/id_rsa
chmod 644 ~/.ssh/id_rsa.pub
chmod 644 ~/.ssh/authorized_keys
chmod 644 ~/.ssh/known_hosts
chmod 600 ~/.ssh/config
```

---

## 🌍 Variables de Entorno

### 📄 Archivo .env

Crea un archivo `.env` en la raíz del proyecto:

```bash
# =======================================================
# CONFIGURACIÓN DE SERVIDORES MCP
# =======================================================

# =====================
# GITHUB MCP SERVER
# =====================
# Token personal de GitHub
GITHUB_TOKEN=ghp_tu_token_real_aqui

# =====================
# SSH MCP SERVER
# =====================
# Configuración de auditoría
ENABLE_AUDIT_LOG=true
MAX_CONNECTIONS=5

# =====================
# SERVIDORES DE PRUEBA
# =====================
# URL del servidor web para testing
TEST_SERVER_URL=https://tu-servidor.com:8986

# Credenciales de administrador
TEST_ADMIN_USERNAME=admin
TEST_ADMIN_PASSWORD=tu_password_admin_seguro

# Credenciales de usuario normal
TEST_USER_USERNAME=usuario
TEST_USER_PASSWORD=tu_password_usuario_seguro

# =====================
# CONFIGURACIÓN SSH
# =====================
# Puerto SSH por defecto
SSH_DEFAULT_PORT=22

# Timeout de conexión (milisegundos)
SSH_CONNECTION_TIMEOUT=10000

# Ruta a clave privada SSH
SSH_PRIVATE_KEY_PATH=/home/usuario/.ssh/id_rsa

# Passphrase para clave privada (si aplica)
SSH_PRIVATE_KEY_PASSPHRASE=tu_passphrase_si_tienes

# =====================
# CONFIGURACIÓN DE SEGURIDAD
# =====================
# Forzar autenticación por clave
ENFORCE_KEY_AUTH=true

# Permitir autenticación por contraseña
ALLOW_PASSWORD_AUTH=false

# Máximo intentos de login
MAX_LOGIN_ATTEMPTS=3

# Timeout de sesión (segundos)
SESSION_TIMEOUT=3600

# =====================
# LOGGING Y AUDITORÍA
# =====================
# Archivo de log de auditoría
AUDIT_LOG_FILE=./logs/mcp-audit.log

# Nivel de logging (debug, info, warn, error)
LOG_LEVEL=info

# Rotar logs diariamente
LOG_ROTATION=daily

# =====================
# CONFIGURACIÓN AVANZADA
# =====================
# Límite de memoria para operaciones (MB)
MEMORY_LIMIT=512

# Workers concurrentes
MAX_CONCURRENT_OPERATIONS=10

# Cache TTL (segundos)
CACHE_TTL=300
```

### 🔧 Configuración Claude

Archivo `claude-config.json`:

```json
{
  "mcpServers": {
    "ssh-admin": {
      "command": "node",
      "args": ["./ssh-mcp-server/dist/index.js"],
      "env": {
        "ENABLE_AUDIT_LOG": "true",
        "MAX_CONNECTIONS": "5",
        "SSH_DEFAULT_PORT": "22"
      }
    },
    "github": {
      "command": "node", 
      "args": ["./github-mcp-server/dist/index.js"],
      "env": {
        "GITHUB_TOKEN": "${GITHUB_TOKEN}",
        "ENABLE_AUDIT_LOG": "true"
      }
    }
  }
}
```

---

## 🚀 Instalación y Configuración

### 📋 Prerrequisitos

```bash
# Node.js 18 o superior
node --version  # v18.0.0+

# NPM o Yarn
npm --version   # 8.0.0+

# Git
git --version   # 2.30.0+

# SSH client
ssh -V          # OpenSSH_8.0+
```

### 📦 Instalación Paso a Paso

1. **Clonar Repositorio**
   ```bash
   git clone https://github.com/tu-usuario/server-mcp.git
   cd server-mcp
   ```

2. **Instalar Dependencias**
   ```bash
   # Para todos los servidores
   ./scripts/build-all.sh
   
   # O individualmente
   cd ssh-mcp-server && npm install && npm run build
   cd ../github-mcp-server && npm install && npm run build
   ```

3. **Configurar Variables de Entorno**
   ```bash
   # Copiar template
   cp .env.example .env
   
   # Editar con tus valores reales
   nano .env
   ```

4. **Configurar Claude**
   ```bash
   # Copiar template de configuración
   cp claude-config-example.json claude-config.json
   
   # El archivo ya usa variables de entorno
   ```

5. **Probar Conexión**
   ```bash
   # Probar SSH Server
   node ssh-mcp-server/dist/index.js
   
   # Probar GitHub Server
   node github-mcp-server/dist/index.js
   ```

### 🔍 Verificación de Instalación

```bash
# Verificar que los servidores compilen
npm run build

# Verificar variables de entorno
node -e "console.log(process.env.GITHUB_TOKEN ? '✅ GitHub Token configurado' : '❌ Falta GitHub Token')"

# Verificar conexión SSH
ssh -T git@github.com  # Para GitHub
ssh usuario@tu-servidor.com  # Para tu servidor
```

---

## 🛡️ Seguridad y Mejores Prácticas

### 🔒 Protección de Tokens

1. **Rotación Regular**
   ```bash
   # Renovar tokens cada 90 días
   # Configurar recordatorios en calendario
   ```

2. **Principio de Menor Privilegio**
   ```bash
   # Solo permisos necesarios
   # Revisar scopes periódicamente
   ```

3. **Monitoreo de Uso**
   ```bash
   # Revisar logs de acceso
   tail -f logs/mcp-audit.log
   ```

### 🚫 Archivos a NO Commitear

```gitignore
# Variables de entorno
.env
.env.local
.env.production

# Configuraciones con secrets
claude-config.json
*config*.json
!*config-example.json

# Claves SSH
*.pem
*.key
id_rsa*
id_ed25519*

# Scripts de prueba con credenciales
test_*.js
*password*.js

# Logs con información sensible
*.log
logs/
audit-*.log
```

### 🔐 Cifrado de Datos Sensibles

```bash
# Usar herramientas como age o gpg
echo "secreto" | age -p > secreto.age

# O para archivos completos
age -p -o .env.encrypted .env
```

### 🚨 Detección de Secrets Expuestos

```bash
# Instalar herramientas de detección
npm install -g @gitguardian/ggshield

# Escanear antes de commit
ggshield secret scan path .

# Pre-commit hook
echo '#!/bin/sh\nggshield secret scan pre-commit' > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

---

## 🛠️ Troubleshooting

### ❌ Problemas Comunes y Soluciones

#### Error: "Invalid GitHub token"

```bash
# Verificar token
curl -H "Authorization: token $GITHUB_TOKEN" https://api.github.com/user

# Si falla, regenerar token en:
# https://github.com/settings/tokens
```

#### Error: "SSH connection refused"

```bash
# Verificar conectividad
ssh -v usuario@servidor.com

# Verificar servicio SSH
sudo systemctl status ssh

# Verificar puerto
nmap -p 22 servidor.com
```

#### Error: "Permission denied (publickey)"

```bash
# Verificar clave
ssh-add -l

# Agregar clave si no está
ssh-add ~/.ssh/id_rsa

# Verificar permisos
ls -la ~/.ssh/
```

#### Error: "ENOENT: no such file or directory, open '.env'"

```bash
# Crear archivo .env
cp .env.example .env

# Verificar ubicación
pwd
ls -la .env
```

### 📊 Logs y Monitoreo

```bash
# Ver logs en tiempo real
tail -f logs/mcp-audit.log

# Buscar errores
grep -i error logs/*.log

# Estadísticas de uso
awk '{print $1}' logs/mcp-audit.log | sort | uniq -c
```

### 🧪 Testing

```bash
# Probar conexión SSH
ssh -T usuario@servidor.com

# Probar GitHub API
curl -H "Authorization: token $GITHUB_TOKEN" \
     https://api.github.com/user/repos

# Probar variables de entorno
node -e "require('dotenv').config(); console.log(Object.keys(process.env).filter(k => k.includes('GITHUB')))"
```

---

## 📚 Recursos Adicionales

### 🔗 Enlaces Útiles

- [Documentación MCP](https://modelcontextprotocol.io/)
- [GitHub API Documentation](https://docs.github.com/en/rest)
- [SSH.com - SSH Keys](https://www.ssh.com/academy/ssh/keygen)
- [Claude AI Documentation](https://docs.anthropic.com/)

### 📖 Guías Relacionadas

- `ssh-mcp-server/README.md` - Documentación específica SSH
- `github-mcp-server/README.md` - Documentación específica GitHub
- `roadmap-mcp/` - Roadmap completo de aprendizaje MCP

### 🆘 Soporte

Si tienes problemas:

1. **Revisa los logs**: `logs/mcp-audit.log`
2. **Verifica la configuración**: `.env` y `claude-config.json`
3. **Consulta la documentación**: README específicos de cada servidor
4. **Abre un issue**: Con detalles completos del error

---

**⚠️ RECORDATORIO IMPORTANTE**: Mantén tus tokens y credenciales seguros. Nunca los compartas públicamente ni los incluyas en commits de git.
