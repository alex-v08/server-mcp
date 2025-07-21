#!/bin/bash

# Script para configurar el repositorio GitHub
set -e

# Verificar que git esté inicializado
if [[ ! -d ".git" ]]; then
    echo "🚀 Inicializando repositorio Git..."
    git init
fi

# Verificar si gh CLI está instalado
if ! command -v gh &> /dev/null; then
    echo "❌ GitHub CLI (gh) no está instalado"
    echo "📥 Instalar desde: https://cli.github.com/"
    exit 1
fi

# Verificar si el usuario está autenticado
if ! gh auth status &> /dev/null; then
    echo "🔐 Autenticando con GitHub..."
    gh auth login
fi

# Crear repositorio privado en GitHub
echo "📝 Creando repositorio privado 'mcp-server'..."
gh repo create mcp-server --private --description "Colección de servidores MCP para Claude Code" --clone=false

# Obtener el nombre de usuario de GitHub
GH_USER=$(gh api user --jq .login)
REPO_URL="https://github.com/${GH_USER}/mcp-server.git"

echo "🔗 Configurando remote origin..."
git remote remove origin 2>/dev/null || true
git remote add origin "$REPO_URL"

# Añadir todos los archivos
echo "📁 Añadiendo archivos al staging..."
git add .

# Commit inicial
echo "💾 Creando commit inicial..."
git commit -m "🚀 Inicializar repositorio MCP Servers

## Contenido Inicial

### SSH MCP Server ✅
- 7 herramientas SSH seguras
- Sistema de auditoría completo  
- 5 prompts de administración guiada
- 4 recursos informativos
- Capa de seguridad robusta
- Documentación Obsidian completa

### Infraestructura
- Estructura base para futuros servidores
- Scripts de automatización (new-server, build-all)
- Estándares de desarrollo establecidos
- Template para nuevos servidores MCP

### Documentación
- README principal con roadmap
- Documentación técnica completa
- Guías de contribución
- Standards y convenciones

## Próximos Servidores MCP
- 🐳 Docker MCP Server
- 🌐 AWS MCP Server  
- 🔄 CI/CD MCP Server
- 📊 Monitoring MCP Server
- 🗄️ Database MCP Server

🤖 Generated with [Claude Code](https://claude.ai/code)

Co-Authored-By: Claude <noreply@anthropic.com>"

# Push al repositorio remoto
echo "🚀 Subiendo al repositorio GitHub..."
git branch -M main
git push -u origin main

echo
echo "✅ ¡Repositorio GitHub configurado exitosamente!"
echo
echo "🔗 URL del repositorio: ${REPO_URL}"
echo "📊 Panel de GitHub: https://github.com/${GH_USER}/mcp-server"
echo
echo "📝 Próximos pasos:"
echo "   1. Clonar en otras máquinas: git clone ${REPO_URL}"
echo "   2. Desarrollar nuevos servidores MCP"
echo "   3. Usar workflow de branches para contribuciones"
echo
echo "🛠️ Comandos útiles:"
echo "   ./scripts/new-server.sh [nombre] [descripcion]"
echo "   ./scripts/build-all.sh"
echo "   gh repo view --web  # Abrir en navegador"
echo
echo "🎉 ¡Tu colección de servidores MCP está lista!"