# 🐙 GitHub MCP Server

Servidor MCP (Model Context Protocol) para gestión completa de GitHub con autenticación segura y automatización inteligente.

## 🌟 Características Principales

- **Autenticación Segura**: Soporte para tokens personales de GitHub
- **Gestión Completa**: Repositorios, issues, PRs, commits, branches y archivos
- **Automatización Inteligente**: Prompts pre-configurados para workflows comunes
- **Auditoría Completa**: Registro detallado de todas las operaciones
- **Recursos Informativos**: Guías, plantillas y mejores prácticas
- **Rate Limit Aware**: Manejo inteligente de límites de la API

## 🛠️ Herramientas Disponibles

### Autenticación
- `github_auth`: Autenticar con token personal de GitHub

### Repositorios
- `github_list_repos`: Listar repositorios de usuario/organización
- `github_get_repo`: Obtener información detallada de repositorio
- `github_create_repo`: Crear nuevo repositorio

### Issues y Pull Requests
- `github_list_issues`: Listar issues de repositorio
- `github_create_issue`: Crear nuevo issue
- `github_list_prs`: Listar Pull Requests

### Código y Commits
- `github_list_commits`: Listar commits de repositorio
- `github_list_branches`: Listar branches
- `github_get_file`: Obtener contenido de archivos/directorios

## 📊 Recursos Disponibles

- `github://audit-stats`: Estadísticas de uso y actividad
- `github://audit-logs`: Logs de auditoría de operaciones
- `github://api-guide`: Guía completa de la API de GitHub
- `github://rate-limits`: Información sobre límites de la API
- `github://templates`: Plantillas para issues y PRs

## 🤖 Prompts de Automatización

- `github_setup_project`: Configurar proyecto GitHub desde cero
- `github_project_health_check`: Análisis de salud de proyecto
- `github_issue_triage`: Clasificación inteligente de issues
- `github_release_preparation`: Preparación automática de releases
- `github_code_review_summary`: Resumen de PRs pendientes

## 📦 Instalación

1. **Instalar dependencias**:
```bash
cd github-mcp-server
npm install
```

2. **Configurar variables de entorno**:
```bash
cp .env.example .env
# Editar .env con tu token de GitHub
```

3. **Compilar TypeScript**:
```bash
npm run build
```

4. **Configurar Claude Code**:
```json
{
  "mcpServers": {
    "github": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/ruta/a/github-mcp-server",
      "env": {
        "GITHUB_TOKEN": "ghp_tu_token_aqui"
      }
    }
  }
}
```

## 🔐 Configuración de GitHub Token

### Opción 1: Personal Access Token (Classic)

1. Ve a [GitHub Settings > Tokens](https://github.com/settings/tokens)
2. Genera un nuevo token con estos scopes:
   - `repo` - Acceso completo a repositorios
   - `read:user` - Leer perfil de usuario
   - `user:email` - Acceso a emails

### Opción 2: Fine-grained Token (Recomendado)

1. Ve a [Fine-grained tokens](https://github.com/settings/personal-access-tokens/new)
2. Configura estos permisos:
   - Contents: Read/Write
   - Issues: Read/Write
   - Pull requests: Read/Write
   - Metadata: Read

## 🚀 Uso Básico

### 1. Autenticación
```
Autenticar con GitHub usando token: ghp_tu_token_aqui
```

### 2. Listar Repositorios
```
Mostrar mis repositorios de GitHub
```

### 3. Gestionar Issues
```
Listar issues abiertos del repositorio usuario/proyecto
```

### 4. Automatización con Prompts
```
Realizar chequeo de salud del proyecto usuario/proyecto
```

## 📈 Casos de Uso Comunes

### Monitoreo de Proyectos
1. Autenticar con GitHub
2. Usar `github_project_health_check` para análisis completo
3. Revisar métricas en recursos de auditoría

### Gestión de Issues
1. Usar `github_issue_triage` para clasificación
2. Crear issues con plantillas predefinidas
3. Monitorear progreso con estadísticas

### Preparación de Releases
1. Usar `github_release_preparation` para análisis
2. Revisar commits y PRs cerrados
3. Generar release notes automáticas

### Code Review Workflow
1. Usar `github_code_review_summary` para PRs pendientes
2. Priorizar reviews por urgencia
3. Asignar reviewers eficientemente

## 🔍 Ejemplos de Comandos

### Configurar Nuevo Proyecto
```typescript
// Usar prompt github_setup_project
{
  "projectName": "mi-nuevo-proyecto",
  "description": "Descripción del proyecto",
  "isPrivate": false
}
```

### Analizar Repositorio
```typescript
// Obtener info detallada
{
  "owner": "usuario",
  "repo": "proyecto"
}
```

### Crear Issue con Plantilla
```typescript
{
  "owner": "usuario",
  "repo": "proyecto", 
  "title": "🐛 Bug: Error en login",
  "body": "[Usar plantilla de github://templates]",
  "labels": ["bug", "high-priority"]
}
```

## 📊 Monitoreo y Auditoría

### Ver Estadísticas
```
Consultar recurso github://audit-stats para métricas generales
```

### Revisar Logs
```
Consultar recurso github://audit-logs para operaciones recientes
```

### Información de Rate Limits
```
Consultar recurso github://rate-limits para límites actuales
```

## ⚙️ Configuración Avanzada

### Variables de Entorno Completas

```bash
# GitHub Configuration
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GITHUB_DEFAULT_OWNER=tu-usuario
GITHUB_DEFAULT_REPO=tu-repo-principal

# API Configuration
GITHUB_API_BASE_URL=https://api.github.com
GITHUB_API_VERSION=2022-11-28

# Auditoría
ENABLE_AUDIT_LOG=true
AUDIT_LOG_FILE=github-audit.log

# Performance
ENABLE_CACHE=true
CACHE_TTL_SECONDS=300
MAX_REQUESTS_PER_MINUTE=60
```

## 🐛 Troubleshooting

### Error: "401 Unauthorized"
- Verificar que el token de GitHub sea válido
- Comprobar que el token tenga los permisos necesarios
- Regenerar token si es muy antiguo

### Error: "403 Forbidden"
- Rate limit alcanzado - esperar antes de continuar
- Permisos insuficientes del token
- Repositorio privado sin acceso

### Error: "No autenticado"
- Ejecutar `github_auth` primero con tu token
- Verificar configuración de variables de entorno

## 🤝 Workflows Recomendados

### Workflow Diario
1. Autenticar al inicio del día
2. Revisar PRs pendientes con `github_code_review_summary`
3. Hacer triage de issues nuevos
4. Monitorear estadísticas de actividad

### Workflow de Release
1. Usar `github_release_preparation` 
2. Revisar commits desde último release
3. Verificar issues cerrados
4. Generar y publicar release notes

### Workflow de Mantenimiento
1. Hacer `github_project_health_check` semanal
2. Revisar branches obsoletos
3. Limpiar issues antiguos
4. Actualizar documentación

## 📄 Licencia

MIT License - Ver [LICENSE](LICENSE) para detalles

## 🔗 Enlaces Útiles

- [GitHub API Documentation](https://docs.github.com/en/rest)
- [Personal Access Tokens](https://github.com/settings/tokens)
- [Claude Code Documentation](https://docs.anthropic.com/claude-code)
- [Model Context Protocol](https://modelcontextprotocol.io)

---

> [!tip] Tip Profesional
> Usa los prompts de automatización para workflows comunes y consulta los recursos informativos para mejores prácticas y plantillas.