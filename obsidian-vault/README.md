# 🧠 Vault Obsidian: Roadmap MCP Server

¡Bienvenido al vault de Obsidian más completo para aprender MCP (Model Context Protocol) Server! Este vault está optimizado para Obsidian con todas las características avanzadas habilitadas.

## 🚀 Inicio Rápido

1. **Abre Obsidian** y selecciona "Open folder as vault"
2. **Selecciona esta carpeta** (`obsidian-vault`)
3. **Instala plugins recomendados** (automáticamente configurados)
4. **Comienza con** [[🏠 Inicio - Roadmap MCP Server]]

## 🗂️ Estructura del Vault

### 📁 Carpetas Principales

- **[[00-Meta]]** - Navegación y gestión del vault
- **[[01-Fundamentos]]** - Conceptos básicos (Capítulos 1-4)
- **[[02-Desarrollo]]** - Desarrollo práctico (Capítulos 5-7)
- **[[03-Avanzado]]** - Características avanzadas (Capítulos 8-10)
- **[[04-Produccion]]** - Deployment y operaciones
- **[[05-Recursos]]** - Referencias y herramientas
- **[[06-Proyectos]]** - Proyectos prácticos paso a paso

## ✨ Características de Obsidian Habilitadas

### 🔗 Enlaces y Navegación
- **Enlaces bidireccionales** entre capítulos
- **Gráfico de conocimiento** interactivo
- **Navegación rápida** con Ctrl+O/Cmd+O
- **Backlinks** automáticos

### 🏷️ Sistema de Tags
- `#roadmap-mcp` - Contenido principal del roadmap
- `#principiante` `#intermedio` `#avanzado` - Niveles
- `#proyecto` `#tutorial` `#referencia` - Tipos de contenido
- `#herramientas` `#recursos` `#prompts` - Temas específicos

### 📊 Queries Dataview
- **Progreso automático** de capítulos
- **Lista de proyectos** con estado
- **Recursos por categoría**
- **Métricas de aprendizaje**

### 📝 Templates y Snippets
- **Templates reutilizables** para nuevos contenidos
- **Snippets de código** para desarrollo MCP
- **Estructura consistente** en todos los documentos

## 🧭 Navegación Recomendada

### Para Principiantes
```
🏠 Inicio → 📖 Introducción → 🔧 Conceptos Básicos → ⚙️ Configuración → 🚀 Primer Servidor
```

### Para Desarrolladores Experimentados
```
🏠 Inicio → 🚀 Primer Servidor → 🛠️ Tools → 📁 Resources → 💬 Prompts
```

### Para Casos Avanzados
```
Roadmap completo + Proyectos prácticos + Referencias técnicas
```

## 🔌 Plugins Obsidian Recomendados

### Incluidos en la Configuración
- **Dataview** - Queries dinámicas y vistas de datos
- **Tag Wrangler** - Gestión avanzada de tags
- **Templater** - Templates dinámicos
- **Calendar** - Vista de calendario para tracking
- **Obsidian Git** - Versionado automático

### Opcionales pero Útiles
- **Excalidraw** - Diagramas y sketches
- **Advanced Tables** - Tablas mejoradas
- **Code Block Enhancer** - Mejor highlighting de código
- **Mind Map** - Mapas mentales
- **Kanban** - Tableros de tareas

## 📈 Tracking de Progreso

### Página Principal de Progreso
[[🎯 Progreso del Aprendizaje]] - Tu dashboard personal

### Queries Automáticas
```dataview
TABLE WITHOUT ID
  file.link as "Capítulo",
  choice(completado, "✅", "⏳") as "Estado"
FROM #roadmap-mcp 
WHERE type = "capitulo"
SORT file.name ASC
```

### Métricas de Aprendizaje
- Capítulos completados
- Proyectos terminados
- Tiempo invertido
- Conceptos dominados

## 🎯 Cómo Maximizar el Uso

### 1. Usa el Gráfico de Conocimiento
- **Vista global:** Cmd/Ctrl + G
- **Identifica conexiones** entre conceptos
- **Descubre contenido relacionado**

### 2. Aprovecha las Búsquedas
- **Búsqueda global:** Cmd/Ctrl + Shift + F
- **Búsqueda por tags:** Busca `tag:#proyecto`
- **Búsqueda semántica** con términos técnicos

### 3. Personaliza tu Workspace
- **Crea tu propio dashboard** con queries Dataview
- **Usa templates** para nuevas notas
- **Organiza con tags** personalizados

### 4. Mantén Notas de Progreso
- **Actualiza tu progreso** regularmente
- **Documenta aprendizajes** y dificultades
- **Crea conexiones** entre conceptos

## 🔧 Configuración Avanzada

### Hotkeys Útiles
- `Ctrl/Cmd + P` - Command palette
- `Ctrl/Cmd + O` - Quick switcher
- `Ctrl/Cmd + Shift + F` - Search in all files
- `Ctrl/Cmd + G` - Graph view
- `Ctrl/Cmd + E` - Toggle edit/preview

### CSS Customizations
El vault incluye CSS personalizado para:
- **Mejor legibilidad** de código
- **Highlighting** de callouts MCP
- **Iconos personalizados** para tipos de contenido
- **Colores temáticos** para diferentes niveles

### Dataview Queries Personalizadas
```dataview
// Mostrar proyectos pendientes
LIST
FROM #proyecto 
WHERE !completado
SORT dificultad ASC
```

```dataview
// Mostrar recursos por categoría
TABLE categoria, file.link as "Recurso"
FROM #referencia 
GROUP BY categoria
```

## 🤝 Contribuir al Vault

### Reportar Problemas
- Enlaces rotos
- Contenido desactualizado
- Errores en código

### Sugerir Mejoras
- Nuevos capítulos
- Recursos adicionales
- Mejores explicaciones

### Compartir Experiencias
- Casos de uso reales
- Proyectos implementados
- Lecciones aprendidas

## 📚 Recursos Adicionales

### Dentro del Vault
- [[📝 Templates de Código]] - Snippets reutilizables
- [[🔍 MCP Inspector]] - Herramientas de debugging
- [[📚 Documentación de Referencia]] - Links oficiales

### Fuera del Vault
- [Documentación Oficial MCP](https://modelcontextprotocol.io)
- [Discord Comunidad](https://discord.gg/mcp)
- [GitHub Ejemplos](https://github.com/modelcontextprotocol/examples)

## 🎉 ¡Comienza Tu Viaje!

### Primer Paso
[[🏠 Inicio - Roadmap MCP Server|🚀 Ir a la Página Principal]]

### Configura Tu Progreso
[[🎯 Progreso del Aprendizaje|📊 Configurar Tracking]]

### Explora Proyectos
[[🧮 Proyecto - Calculadora MCP|🧮 Primer Proyecto]]

---

> [!tip] **Pro Tip**
> Usa `Ctrl/Cmd + Click` en cualquier enlace para abrirlo en una nueva pestaña y mantener tu lugar actual.

> [!quote] **Filosofía del Vault**
> *"El conocimiento conectado es conocimiento potenciado. Cada nota en este vault está diseñada para conectar con otras, creando una red de aprendizaje interconectada."*

---

**¡Disfruta tu viaje de aprendizaje MCP con Obsidian! 🧠✨**