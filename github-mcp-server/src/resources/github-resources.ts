import { GitHubAuditLogger } from '../utils/audit-logger.js';

export class GitHubResources {
  
  // Obtener estadísticas de auditoría
  static async getAuditStats() {
    try {
      const stats = await GitHubAuditLogger.getAuditStats();
      
      return {
        uri: 'github://audit-stats',
        name: 'Estadísticas de Auditoría GitHub',
        description: 'Estadísticas de uso y actividad del GitHub MCP Server',
        mimeType: 'application/json',
        text: JSON.stringify({
          ...stats,
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo estadísticas: ${error.message}`);
    }
  }
  
  // Obtener logs de auditoría
  static async getAuditLogs(limit: number = 50) {
    try {
      const logs = await GitHubAuditLogger.getAuditLogs(limit);
      
      return {
        uri: `github://audit-logs?limit=${limit}`,
        name: 'Logs de Auditoría GitHub',
        description: `Últimos ${limit} logs de auditoría de operaciones GitHub`,
        mimeType: 'application/json',
        text: JSON.stringify({
          logs,
          count: logs.length,
          timestamp: new Date().toISOString()
        }, null, 2)
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo logs de auditoría: ${error.message}`);
    }
  }
  
  // Obtener guía de la API de GitHub
  static async getApiGuide() {
    try {
      const guide = {
        authentication: {
          description: "El servidor requiere un token personal de GitHub para autenticación",
          tokenTypes: {
            "Personal Access Token (Classic)": {
              url: "https://github.com/settings/tokens",
              scopes: [
                "repo - Acceso completo a repositorios",
                "read:user - Leer perfil de usuario",
                "user:email - Acceso a emails",
                "write:repo_hook - Gestionar webhooks"
              ]
            },
            "Fine-grained Personal Access Token": {
              url: "https://github.com/settings/personal-access-tokens/new",
              permissions: [
                "Contents: Read/Write",
                "Issues: Read/Write", 
                "Pull requests: Read/Write",
                "Metadata: Read"
              ]
            }
          }
        },
        commonWorkflows: {
          "Listar repositorios": [
            "1. github_auth con tu token",
            "2. github_list_repos para ver repositorios"
          ],
          "Gestionar issues": [
            "1. github_auth con tu token",
            "2. github_list_issues para ver issues",
            "3. github_create_issue para crear nuevo"
          ],
          "Explorar código": [
            "1. github_auth con tu token", 
            "2. github_get_repo para info del repo",
            "3. github_get_file para ver archivos",
            "4. github_list_commits para historial"
          ],
          "Monitorear proyecto": [
            "1. github_list_prs para pull requests",
            "2. github_list_branches para branches",
            "3. Usar recursos para estadísticas"
          ]
        },
        rateLimits: {
          "GitHub API": "5000 requests/hora para usuarios autenticados",
          "Búsquedas": "30 requests/minuto",
          "Recomendación": "Usar cache cuando sea posible"
        },
        bestPractices: [
          "Usar tokens con permisos mínimos necesarios",
          "Rotar tokens regularmente",
          "Monitorear logs de auditoría",
          "Cachear respuestas para mejor rendimiento",
          "Usar webhooks para notificaciones en tiempo real"
        ],
        troubleshooting: {
          "401 Unauthorized": "Verificar token válido y permisos",
          "403 Forbidden": "Rate limit alcanzado o permisos insuficientes", 
          "404 Not Found": "Repositorio privado o no existe",
          "422 Validation Failed": "Parámetros inválidos en la request"
        }
      };
      
      return {
        uri: 'github://api-guide',
        name: 'Guía de la API de GitHub',
        description: 'Documentación y mejores prácticas para usar el GitHub MCP Server',
        mimeType: 'application/json',
        text: JSON.stringify(guide, null, 2)
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo guía de API: ${error.message}`);
    }
  }
  
  // Obtener información de rate limits
  static async getRateLimitInfo() {
    try {
      const info = {
        description: "Información sobre límites de la API de GitHub",
        limits: {
          core: {
            limit: 5000,
            window: "1 hora",
            description: "Requests generales de API"
          },
          search: {
            limit: 30,
            window: "1 minuto", 
            description: "Búsquedas en GitHub"
          },
          graphql: {
            limit: 5000,
            window: "1 hora",
            description: "Queries GraphQL"
          }
        },
        recommendations: [
          "Usar autenticación para límites más altos",
          "Implementar cache para reducir requests",
          "Usar conditional requests con ETags",
          "Monitorear headers X-RateLimit-*",
          "Usar webhooks en lugar de polling"
        ],
        headers: {
          "X-RateLimit-Limit": "Límite total por ventana",
          "X-RateLimit-Remaining": "Requests restantes",
          "X-RateLimit-Reset": "Timestamp de reset",
          "X-RateLimit-Used": "Requests usados"
        }
      };
      
      return {
        uri: 'github://rate-limits',
        name: 'Información de Rate Limits',
        description: 'Límites y recomendaciones para la API de GitHub',
        mimeType: 'application/json',
        text: JSON.stringify(info, null, 2)
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo info de rate limits: ${error.message}`);
    }
  }
  
  // Obtener plantillas de issues y PRs
  static async getTemplates() {
    try {
      const templates = {
        issueTemplates: {
          bugReport: {
            title: "🐛 Bug Report: [Descripción breve]",
            body: `## 🐛 Descripción del Bug
Descripción clara y concisa de qué es el bug.

## 🔄 Pasos para Reproducir
1. Ve a '...'
2. Haz clic en '....'
3. Desplázate hacia '....'
4. Ver error

## ✅ Comportamiento Esperado
Descripción clara de lo que esperabas que pasara.

## 📷 Capturas de Pantalla
Si aplica, añade capturas para explicar el problema.

## 🖥️ Información del Sistema
- OS: [ej. iOS]
- Browser: [ej. chrome, safari]
- Version: [ej. 22]

## 📝 Contexto Adicional
Cualquier otra información sobre el problema.`,
            labels: ["bug", "needs-triage"]
          },
          featureRequest: {
            title: "✨ Feature Request: [Descripción breve]",
            body: `## ✨ Descripción del Feature
Descripción clara de qué quieres que pase.

## 🎯 Problema que Resuelve
Describe el problema que estás tratando de resolver.

## 💡 Solución Propuesta
Descripción de la solución que te gustaría.

## 🔄 Alternativas Consideradas
Describe alternativas que has considerado.

## 📝 Contexto Adicional
Cualquier otra información sobre el feature request.`,
            labels: ["enhancement", "needs-discussion"]
          },
          question: {
            title: "❓ Question: [Tu pregunta]",
            body: `## ❓ Pregunta
Describe tu pregunta claramente.

## 🎯 Contexto
Proporciona contexto sobre lo que estás tratando de hacer.

## 🔍 Lo que ya intentaste
Describe qué ya has intentado.

## 📚 Documentación Revisada
Lista qué documentación ya revisaste.`,
            labels: ["question", "help-wanted"]
          }
        },
        prTemplates: {
          default: {
            title: "[Tipo] Descripción breve de los cambios",
            body: `## 📝 Descripción
Descripción clara de los cambios realizados.

## 🎯 Tipo de Cambio
- [ ] Bug fix (cambio no-breaking que soluciona un issue)
- [ ] New feature (cambio no-breaking que añade funcionalidad)
- [ ] Breaking change (fix o feature que causaría que funcionalidad existente no funcione como esperado)
- [ ] Documentation update (cambios solo en documentación)

## 🧪 Testing
Describe las pruebas que ejecutaste para verificar tus cambios.

## ✅ Checklist
- [ ] Mi código sigue las guías de estilo del proyecto
- [ ] He realizado self-review de mi código
- [ ] He comentado mi código, especialmente en áreas difíciles de entender
- [ ] He realizado cambios correspondientes a la documentación
- [ ] Mis cambios no generan warnings nuevos
- [ ] He añadido tests que prueban que mi fix es efectivo o que mi feature funciona
- [ ] Tests nuevos y existentes pasan localmente con mis cambios

## 🔗 Issues Relacionados
Fixes #(issue number)`,
          }
        }
      };
      
      return {
        uri: 'github://templates',
        name: 'Plantillas de Issues y PRs',
        description: 'Plantillas predefinidas para crear issues y pull requests',
        mimeType: 'application/json',
        text: JSON.stringify(templates, null, 2)
      };
    } catch (error: any) {
      throw new Error(`Error obteniendo plantillas: ${error.message}`);
    }
  }
}

// Definiciones de recursos para MCP
export const githubResourceDefinitions = [
  {
    uri: 'github://audit-stats',
    name: 'Estadísticas de Auditoría GitHub',
    description: 'Estadísticas de uso y actividad del GitHub MCP Server',
    mimeType: 'application/json'
  },
  {
    uri: 'github://audit-logs',
    name: 'Logs de Auditoría GitHub',
    description: 'Logs de auditoría de operaciones GitHub ejecutadas',
    mimeType: 'application/json'
  },
  {
    uri: 'github://api-guide',
    name: 'Guía de la API de GitHub',
    description: 'Documentación y mejores prácticas para usar el GitHub MCP Server',
    mimeType: 'application/json'
  },
  {
    uri: 'github://rate-limits',
    name: 'Información de Rate Limits',
    description: 'Límites y recomendaciones para la API de GitHub',
    mimeType: 'application/json'
  },
  {
    uri: 'github://templates',
    name: 'Plantillas de Issues y PRs',
    description: 'Plantillas predefinidas para crear issues y pull requests',
    mimeType: 'application/json'
  }
];