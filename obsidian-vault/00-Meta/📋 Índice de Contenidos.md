# 📋 Índice de Contenidos

## 🗂️ Estructura del Vault

### 📁 00-Meta
Archivos de gestión y navegación del vault
- [[🏠 Inicio - Roadmap MCP Server]] - Página principal
- [[📋 Índice de Contenidos]] - Este índice
- [[🎯 Progreso del Aprendizaje]] - Tracking de progreso
- [[📝 Notas Rápidas]] - Apuntes y recordatorios

### 📁 01-Fundamentos  
Conceptos básicos y fundamentos teóricos
- [[📖 01 - Introducción a MCP]]
- [[🔧 02 - Conceptos Básicos]]
- [[⚙️ 03 - Configuración del Entorno]]
- [[🚀 04 - Tu Primer Servidor MCP]]

### 📁 02-Desarrollo
Desarrollo práctico de servidores MCP
- [[🛠️ 05 - Implementando Tools]]
- [[📁 06 - Trabajando con Resources]]  
- [[💬 07 - Sistema de Prompts]]

### 📁 03-Avanzado
Características avanzadas y casos complejos
- [[🎛️ 08 - Características Avanzadas]]
- [[🔗 09 - Integración con Clientes]]
- [[⭐ 10 - Mejores Prácticas]]

### 📁 04-Producción
Deployment y operaciones en producción
- [[🚢 Deployment y DevOps]]
- [[📊 Monitoreo y Observabilidad]]
- [[🔒 Seguridad Avanzada]]

### 📁 05-Recursos
Recursos de apoyo y referencia
- [[📚 Documentación de Referencia]]
- [[🔍 MCP Inspector]]
- [[🧪 Cliente de Pruebas]]
- [[📝 Templates de Código]]

### 📁 06-Proyectos
Proyectos prácticos paso a paso
- [[🧮 Proyecto - Calculadora MCP]]
- [[📂 Proyecto - Gestor de Archivos]]
- [[📊 Proyecto - Dashboard de Métricas]]

## 🏷️ Sistema de Tags

### Por Nivel
- `#principiante` - Contenido para beginners
- `#intermedio` - Contenido de nivel medio
- `#avanzado` - Contenido avanzado

### Por Tema
- `#fundamentos` - Conceptos básicos
- `#desarrollo` - Implementación práctica
- `#herramientas` - Tools y utilidades
- `#recursos` - Sistema de Resources
- `#prompts` - Sistema de Prompts
- `#integracion` - Integración con clientes
- `#produccion` - Deployment y ops
- `#proyecto` - Proyectos prácticos

### Por Tipo
- `#roadmap-mcp` - Parte del roadmap principal
- `#referencia` - Material de consulta
- `#tutorial` - Guías paso a paso
- `#ejemplo` - Ejemplos de código
- `#plantilla` - Templates reutilizables

## 🔗 Enlaces Rápidos

### Empezar Aquí
- [[🏠 Inicio - Roadmap MCP Server|🚀 Página Principal]]
- [[📖 01 - Introducción a MCP|📖 Primer Capítulo]]
- [[🎯 Progreso del Aprendizaje|🎯 Mi Progreso]]

### Desarrollo
- [[⚙️ 03 - Configuración del Entorno|⚙️ Setup del Entorno]]
- [[🚀 04 - Tu Primer Servidor MCP|🚀 Primer Servidor]]
- [[📝 Templates de Código|📝 Code Templates]]

### Proyectos
- [[🧮 Proyecto - Calculadora MCP|🧮 Calculadora]]
- [[📂 Proyecto - Gestor de Archivos|📂 File Manager]]
- [[📊 Proyecto - Dashboard de Métricas|📊 Dashboard]]

### Referencia
- [[📚 Documentación de Referencia|📚 Docs]]
- [[🔍 MCP Inspector|🔍 Inspector]]
- [[🧪 Cliente de Pruebas|🧪 Test Client]]

## 📊 Dataview Queries

### Progreso por Capítulos
```dataview
TABLE WITHOUT ID
  file.link as "Capítulo",
  nivel as "Nivel", 
  tiempo as "Tiempo",
  choice(completado, "✅", "⏳") as "Estado"
FROM #roadmap-mcp 
WHERE type = "capitulo"
SORT file.name ASC
```

### Proyectos Disponibles
```dataview
TABLE WITHOUT ID
  file.link as "Proyecto",
  dificultad as "Dificultad",
  tecnologias as "Tecnologías",
  choice(completado, "✅", "🚧") as "Estado"
FROM #proyecto
SORT dificultad ASC
```

### Recursos por Categoría
```dataview
LIST
FROM #referencia OR #herramientas
GROUP BY categoria
SORT categoria ASC
```

---

#meta #indice #navegacion