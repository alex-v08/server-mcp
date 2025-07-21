// Prompts para automatización de GitHub

export const githubPromptDefinitions = [
  {
    name: 'github_setup_project',
    description: 'Configurar un nuevo proyecto GitHub desde cero',
    arguments: [
      {
        name: 'projectName',
        description: 'Nombre del proyecto',
        required: true
      },
      {
        name: 'description',
        description: 'Descripción del proyecto',
        required: false
      },
      {
        name: 'isPrivate',
        description: 'Repositorio privado (true/false)',
        required: false
      }
    ]
  },
  {
    name: 'github_project_health_check',
    description: 'Verificar salud general de un proyecto GitHub',
    arguments: [
      {
        name: 'owner',
        description: 'Propietario del repositorio',
        required: true
      },
      {
        name: 'repo',
        description: 'Nombre del repositorio',
        required: true
      }
    ]
  },
  {
    name: 'github_issue_triage',
    description: 'Realizar triage de issues abiertos en un repositorio',
    arguments: [
      {
        name: 'owner',
        description: 'Propietario del repositorio',
        required: true
      },
      {
        name: 'repo',
        description: 'Nombre del repositorio',
        required: true
      }
    ]
  },
  {
    name: 'github_release_preparation',
    description: 'Preparar información para un nuevo release',
    arguments: [
      {
        name: 'owner',
        description: 'Propietario del repositorio',
        required: true
      },
      {
        name: 'repo',
        description: 'Nombre del repositorio',
        required: true
      },
      {
        name: 'version',
        description: 'Versión del release (ej: v1.2.3)',
        required: false
      }
    ]
  },
  {
    name: 'github_code_review_summary',
    description: 'Generar resumen de Pull Requests pendientes de review',
    arguments: [
      {
        name: 'owner',
        description: 'Propietario del repositorio',
        required: true
      },
      {
        name: 'repo',
        description: 'Nombre del repositorio',
        required: true
      }
    ]
  }
];

export class GitHubPrompts {
  
  // Configurar nuevo proyecto
  static async generateProjectSetup(projectName: string, description?: string, isPrivate: boolean = false) {
    const steps = [
      "# 🚀 CONFIGURACIÓN DE NUEVO PROYECTO GITHUB",
      "echo '=== CONFIGURANDO PROYECTO: " + projectName + " ==='",
      "",
      "# 1. Crear repositorio",
      `Usar herramienta: github_create_repo`,
      `- name: ${projectName}`,
      description ? `- description: ${description}` : "- description: [Añadir descripción del proyecto]",
      `- private: ${isPrivate}`,
      "",
      "# 2. Configuración inicial recomendada",
      "## Archivos esenciales a crear:",
      "- README.md con descripción del proyecto",
      "- .gitignore apropiado para el lenguaje",
      "- LICENSE (MIT, Apache 2.0, etc.)",
      "- CONTRIBUTING.md con guías de contribución",
      "- CODE_OF_CONDUCT.md",
      "",
      "# 3. Configuración de issues",
      "## Crear labels básicos:",
      "- bug (rojo) - Algo no funciona",
      "- enhancement (azul) - Nueva característica",
      "- documentation (verde) - Mejoras en documentación",
      "- help wanted (naranja) - Ayuda externa bienvenida",
      "- good first issue (verde claro) - Para nuevos contribuidores",
      "",
      "# 4. Plantillas de issues y PRs",
      `Usar recurso: github://templates para obtener plantillas predefinidas`,
      "",
      "# 5. Configuración de branches",
      "## Protección de rama main:",
      "- Requerir reviews antes de merge",
      "- Requerir status checks",
      "- Restringir pushes directos",
      "",
      "# 6. Configuración de Actions (CI/CD)",
      "## Workflows básicos a considerar:",
      "- Tests automáticos",
      "- Linting y formateo",
      "- Build y deployment",
      "- Dependabot para actualizaciones",
      "",
      "✅ Proyecto configurado correctamente"
    ];

    return {
      projectName,
      name: 'Configuración de Nuevo Proyecto',
      description: `Guía completa para configurar el proyecto ${projectName} en GitHub`,
      steps: steps.join('\n'),
      estimatedTime: '15-30 minutos',
      checklist: [
        'Repositorio creado',
        'Archivos básicos añadidos',
        'Labels configurados',
        'Plantillas de issues creadas',
        'Protección de branches activada',
        'CI/CD básico configurado'
      ]
    };
  }

  // Chequeo de salud del proyecto
  static async generateHealthCheck(owner: string, repo: string) {
    const steps = [
      "# 🏥 CHEQUEO DE SALUD DEL PROYECTO GITHUB",
      `echo '=== ANALIZANDO PROYECTO: ${owner}/${repo} ==='`,
      "",
      "# 1. Información general del repositorio",
      `Usar herramienta: github_get_repo`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      "",
      "# 2. Análisis de issues",
      `Usar herramienta: github_list_issues`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: open`,
      "",
      "## Métricas de issues:",
      "- Número total de issues abiertos",
      "- Issues sin asignar",
      "- Issues con labels apropiados",
      "- Antigüedad de issues más viejos",
      "",
      "# 3. Análisis de Pull Requests",
      `Usar herramienta: github_list_prs`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: open`,
      "",
      "## Métricas de PRs:",
      "- PRs abiertos pendientes de review",
      "- PRs mergeables vs con conflictos",
      "- Tiempo promedio desde creación",
      "",
      "# 4. Análisis de branches",
      `Usar herramienta: github_list_branches`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      "",
      "## Métricas de branches:",
      "- Branches activos vs obsoletos",
      "- Branches protegidos configurados",
      "- Branches con commits recientes",
      "",
      "# 5. Actividad reciente",
      `Usar herramienta: github_list_commits`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      "",
      "## Métricas de commits:",
      "- Frecuencia de commits",
      "- Contribuidores activos",
      "- Calidad de mensajes de commit",
      "",
      "# 6. Análisis de contenido",
      `Usar herramienta: github_get_file`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- path: README.md`,
      "",
      "## Archivos esenciales a verificar:",
      "- README.md completo y actualizado",
      "- LICENSE presente",
      "- .gitignore apropiado",
      "- Documentación de contribución",
      "",
      "# 7. Recomendaciones de mejora",
      "## Basado en el análisis:",
      "- Issues que necesitan atención",
      "- PRs que requieren review urgente",
      "- Branches que pueden ser eliminados",
      "- Documentación que necesita actualización",
      "",
      "✅ Chequeo de salud completado"
    ];

    return {
      owner,
      repo,
      name: 'Chequeo de Salud del Proyecto',
      description: `Análisis completo de la salud del proyecto ${owner}/${repo}`,
      steps: steps.join('\n'),
      estimatedTime: '10-15 minutos',
      categories: [
        'Información general',
        'Issues management', 
        'Pull Requests',
        'Branches management',
        'Actividad y commits',
        'Documentación'
      ]
    };
  }

  // Triage de issues
  static async generateIssueTriage(owner: string, repo: string) {
    const steps = [
      "# 🔍 TRIAGE DE ISSUES",
      `echo '=== TRIAJE DE ISSUES: ${owner}/${repo} ==='`,
      "",
      "# 1. Obtener todos los issues abiertos",
      `Usar herramienta: github_list_issues`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: open`,
      "",
      "# 2. Categorización de issues",
      "## Por prioridad:",
      "### 🔴 Alta prioridad:",
      "- Bugs críticos que bloquean funcionalidad principal",
      "- Vulnerabilidades de seguridad",
      "- Issues con muchas reacciones/comentarios",
      "",
      "### 🟡 Media prioridad:",
      "- Bugs menores",
      "- Mejoras de funcionalidad existente",
      "- Issues con asignados pero sin actividad",
      "",
      "### 🟢 Baja prioridad:",
      "- Feature requests",
      "- Mejoras de documentación",
      "- Issues con etiqueta 'help wanted'",
      "",
      "# 3. Análisis por categorías",
      "## Issues sin etiquetas:",
      "- Requieren clasificación manual",
      "- Posibles duplicados a identificar",
      "",
      "## Issues antiguos (>30 días):",
      "- Verificar si siguen siendo relevantes",
      "- Considerar cierre si no hay actividad",
      "- Buscar en commits si fueron resueltos sin cerrar",
      "",
      "## Issues sin asignar:",
      "- Candidatos para 'help wanted'",
      "- Issues simples para 'good first issue'",
      "",
      "# 4. Acciones recomendadas",
      "## Issues a cerrar:",
      "- Duplicados identificados",
      "- Resueltos pero no cerrados",
      "- No reproducibles o inválidos",
      "",
      "## Issues a etiquetar:",
      "- Añadir labels apropiados (bug, enhancement, etc.)",
      "- Marcar nivel de dificultad",
      "- Asignar si hay responsable claro",
      "",
      "## Issues a priorizar:",
      "- Bugs que afectan a muchos usuarios",
      "- Features solicitadas frecuentemente",
      "- Issues con PRs asociados",
      "",
      "# 5. Plantillas de respuesta",
      "## Para issues incompletos:",
      `Usar recurso: github://templates para obtener plantillas`,
      "",
      "## Para issues duplicados:",
      "- Buscar issue original",
      "- Cerrar con referencia al original",
      "",
      "✅ Triage de issues completado"
    ];

    return {
      owner,
      repo,
      name: 'Triage de Issues',
      description: `Proceso sistemático de clasificación y priorización de issues en ${owner}/${repo}`,
      steps: steps.join('\n'),
      estimatedTime: '20-30 minutos',
      outcomes: [
        'Issues categorizados por prioridad',
        'Labels aplicados consistentemente',
        'Issues obsoletos identificados',
        'Plan de acción para issues críticos'
      ]
    };
  }

  // Preparación de release
  static async generateReleasePreparation(owner: string, repo: string, version?: string) {
    const releaseVersion = version || 'v[X.Y.Z]';
    
    const steps = [
      "# 📦 PREPARACIÓN DE RELEASE",
      `echo '=== PREPARANDO RELEASE ${releaseVersion}: ${owner}/${repo} ==='`,
      "",
      "# 1. Análisis de commits desde último release",
      `Usar herramienta: github_list_commits`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      "",
      "## Categorizar commits por tipo:",
      "### 🆕 Features (feat:)",
      "- Nuevas funcionalidades",
      "- Mejoras significativas",
      "",
      "### 🐛 Bug Fixes (fix:)",
      "- Corrección de errores",
      "- Patches de seguridad",
      "",
      "### 📚 Documentation (docs:)",
      "- Actualizaciones de documentación",
      "- Mejoras en README",
      "",
      "### 🔧 Maintenance (chore:, refactor:)",
      "- Refactoring de código",
      "- Actualizaciones de dependencias",
      "- Mejoras de CI/CD",
      "",
      "# 2. Verificar estado de branches",
      `Usar herramienta: github_list_branches`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      "",
      "## Checklist de branches:",
      "- [ ] Rama main está estable",
      "- [ ] Todos los PRs críticos están mergeados",
      "- [ ] No hay branches de features pendientes para esta versión",
      "",
      "# 3. Revisar issues cerrados",
      `Usar herramienta: github_list_issues`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: closed`,
      "",
      "## Issues para incluir en release notes:",
      "- Issues cerrados desde último release",
      "- Features implementadas",
      "- Bugs corregidos importantes",
      "",
      "# 4. Verificar Pull Requests",
      `Usar herramienta: github_list_prs`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: closed`,
      "",
      "## PRs para release notes:",
      "- PRs mergeados desde último release",
      "- Contribuciones de la comunidad",
      "- Breaking changes importantes",
      "",
      "# 5. Preparar Release Notes",
      "## Estructura sugerida:",
      "```markdown",
      `# Release ${releaseVersion}`,
      "",
      "## 🆕 New Features",
      "- [Lista de nuevas funcionalidades]",
      "",
      "## 🐛 Bug Fixes", 
      "- [Lista de bugs corregidos]",
      "",
      "## 📚 Documentation",
      "- [Mejoras en documentación]",
      "",
      "## 🔧 Maintenance",
      "- [Cambios de mantenimiento]",
      "",
      "## 💥 Breaking Changes",
      "- [Cambios que rompen compatibilidad]",
      "",
      "## 🙏 Contributors",
      "- [Lista de contribuidores]",
      "```",
      "",
      "# 6. Checklist pre-release",
      "## Verificaciones técnicas:",
      "- [ ] Tests pasan en CI/CD",
      "- [ ] Build es exitoso",
      "- [ ] Documentación actualizada",
      "- [ ] Version bumping realizado",
      "",
      "## Verificaciones de contenido:",
      "- [ ] Release notes completos",
      "- [ ] Contributors reconocidos",
      "- [ ] Links a issues/PRs funcionales",
      "",
      "# 7. Publicación del release",
      "## Pasos finales:",
      "- Crear tag con la versión",
      "- Publicar release en GitHub",
      "- Anunciar en canales apropiados",
      "- Actualizar documentación externa",
      "",
      "✅ Release preparado para publicación"
    ];

    return {
      owner,
      repo,
      version: releaseVersion,
      name: 'Preparación de Release',
      description: `Proceso completo para preparar el release ${releaseVersion} de ${owner}/${repo}`,
      steps: steps.join('\n'),
      estimatedTime: '30-45 minutos',
      deliverables: [
        'Release notes completos',
        'Lista de cambios categorizados',
        'Checklist de verificación',
        'Plan de publicación'
      ]
    };
  }

  // Resumen de code review
  static async generateCodeReviewSummary(owner: string, repo: string) {
    const steps = [
      "# 👀 RESUMEN DE CODE REVIEWS PENDIENTES",
      `echo '=== PULL REQUESTS PENDIENTES: ${owner}/${repo} ==='`,
      "",
      "# 1. Obtener todos los PRs abiertos",
      `Usar herramienta: github_list_prs`,
      `- owner: ${owner}`,
      `- repo: ${repo}`,
      `- state: open`,
      "",
      "# 2. Análisis por urgencia",
      "## 🔴 PRs críticos (requieren atención inmediata):",
      "- PRs con label 'urgent' o 'hotfix'",
      "- PRs que corrigen vulnerabilidades",
      "- PRs bloqueando otros desarrollos",
      "",
      "## 🟡 PRs normales (requieren review pronto):",
      "- PRs con todas las verificaciones pasando",
      "- PRs con conflictos resueltos",
      "- PRs de colaboradores frecuentes",
      "",
      "## 🟢 PRs de baja prioridad:",
      "- PRs de documentación",
      "- PRs experimentales o WIP",
      "- PRs con verificaciones fallando",
      "",
      "# 3. Análisis por estado técnico",
      "## ✅ Listos para merge:",
      "- Todas las verificaciones pasan",
      "- Sin conflictos de merge",
      "- Reviews aprobados",
      "",
      "## ⚠️ Requieren cambios:",
      "- Verificaciones fallando",
      "- Reviews solicitando cambios",
      "- Conflictos de merge",
      "",
      "## 🔄 En progreso:",
      "- Marked como draft",
      "- Reviews pendientes",
      "- Commits recientes",
      "",
      "# 4. Análisis por antigüedad",
      "## PRs antiguos (>7 días):",
      "- Verificar si siguen siendo relevantes",
      "- Considerar si necesitan rebase",
      "- Contactar a autores para status",
      "",
      "## PRs recientes (<3 días):",
      "- Dar tiempo para auto-review",
      "- Verificar que CI/CD complete",
      "",
      "# 5. Recomendaciones por PR",
      "## Para cada PR analizar:",
      "- Tamaño del PR (líneas cambiadas)",
      "- Complejidad de los cambios",
      "- Área del código afectada",
      "- Experiencia del autor",
      "",
      "## Asignación de reviewers:",
      "- Code owners automáticos",
      "- Expertos en el área modificada",
      "- Balance de carga entre reviewers",
      "",
      "# 6. Plan de acción",
      "## Priorización para reviews:",
      "1. PRs críticos primero",
      "2. PRs listos para merge",
      "3. PRs antiguos que necesitan atención",
      "4. PRs nuevos por orden de llegada",
      "",
      "## Comunicación con autores:",
      "- Feedback constructivo",
      "- Timeframes realistas",
      "- Reconocimiento de contribuciones",
      "",
      "✅ Plan de code review establecido"
    ];

    return {
      owner,
      repo,
      name: 'Resumen de Code Reviews',
      description: `Análisis y priorización de Pull Requests pendientes en ${owner}/${repo}`,
      steps: steps.join('\n'),
      estimatedTime: '15-20 minutos',
      focus: [
        'Identificación de PRs críticos',
        'Estado técnico de cada PR',
        'Plan de priorización',
        'Asignación eficiente de reviewers'
      ]
    };
  }
}