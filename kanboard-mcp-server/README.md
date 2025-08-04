# Kanboard MCP Server

Un servidor MCP (Model Context Protocol) para la gestión completa de Kanboard, que permite administrar proyectos, tareas, tableros y más desde Claude Code.

## Características

- 🎯 **Gestión de Proyectos**: Crear, leer, actualizar y eliminar proyectos
- 📋 **Administración de Tareas**: Control completo de tareas con estados, prioridades y fechas
- 🏗️ **Configuración de Tableros**: Manejo de columnas y swimlanes
- 📊 **Recursos Informativos**: Acceso directo a datos de proyectos y tableros
- 🤖 **Prompts Inteligentes**: Análisis automatizado y reportes de productividad

## Instalación

1. **Instalar dependencias**:
```bash
cd kanboard-mcp-server
npm install
```

2. **Configurar variables de entorno**:
```bash
cp .env.example .env
# Editar .env con tu configuración de Kanboard
```

3. **Compilar el proyecto**:
```bash
npm run build
```

## Configuración

### Variables de Entorno

Crea un archivo `.env` con:

```env
KANBOARD_URL=http://tu-kanboard-url
KANBOARD_API_KEY=tu_api_key_aqui
```

### Obtener API Key de Kanboard

1. Accede a tu instancia de Kanboard
2. Ve a **Settings** → **API**
3. Copia tu API key
4. Pégala en el archivo `.env`

## Uso

### Como servidor independiente
```bash
npm start
```

### Integración con Claude Code

Agrega la configuración a tu `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "kanboard": {
      "command": "node",
      "args": ["/ruta/a/kanboard-mcp-server/dist/index.js"],
      "env": {
        "KANBOARD_URL": "http://tu-kanboard-url",
        "KANBOARD_API_KEY": "tu_api_key"
      }
    }
  }
}
```

## Herramientas Disponibles

### Proyectos
- `kanboard_get_all_projects` - Listar todos los proyectos
- `kanboard_get_project` - Obtener detalles de un proyecto
- `kanboard_create_project` - Crear nuevo proyecto
- `kanboard_update_project` - Actualizar proyecto existente
- `kanboard_remove_project` - Eliminar proyecto

### Tareas
- `kanboard_create_task` - Crear nueva tarea
- `kanboard_get_task` - Obtener detalles de una tarea
- `kanboard_get_all_tasks` - Listar todas las tareas de un proyecto
- `kanboard_update_task` - Actualizar tarea existente
- `kanboard_move_task` - Mover tarea entre columnas
- `kanboard_open_task` - Abrir tarea cerrada
- `kanboard_close_task` - Cerrar tarea abierta
- `kanboard_remove_task` - Eliminar tarea
- `kanboard_search_tasks` - Buscar tareas

### Tablero
- `kanboard_get_board` - Obtener estructura del tablero
- `kanboard_get_columns` - Listar columnas del proyecto
- `kanboard_add_column` - Agregar nueva columna
- `kanboard_update_column` - Actualizar columna existente
- `kanboard_remove_column` - Eliminar columna
- `kanboard_get_swimlanes` - Obtener swimlanes
- `kanboard_add_swimlane` - Agregar nuevo swimlane
- `kanboard_update_swimlane` - Actualizar swimlane
- `kanboard_remove_swimlane` - Eliminar swimlane

## Recursos

- `kanboard://projects` - Lista de todos los proyectos
- `kanboard://project/{id}` - Detalles de proyecto específico
- `kanboard://project/{id}/tasks` - Tareas de un proyecto
- `kanboard://project/{id}/board` - Estructura del tablero
- `kanboard://project/{id}/columns` - Columnas del proyecto
- `kanboard://project/{id}/swimlanes` - Swimlanes del proyecto
- `kanboard://task/{id}` - Detalles de tarea específica
- `kanboard://users` - Lista de usuarios

## Prompts Inteligentes

- `kanboard_project_overview` - Análisis completo del proyecto
- `kanboard_task_analysis` - Análisis de distribución de tareas
- `kanboard_board_status` - Estado actual del tablero
- `kanboard_productivity_report` - Reporte de productividad

## Desarrollo

### Estructura del Proyecto
```
src/
├── index.ts              # Servidor principal
├── types/
│   └── kanboard.ts       # Tipos TypeScript
├── utils/
│   └── kanboard-client.ts # Cliente API de Kanboard
├── tools/
│   ├── project-tools.ts  # Herramientas de proyectos
│   ├── task-tools.ts     # Herramientas de tareas
│   └── board-tools.ts    # Herramientas de tablero
├── resources/
│   └── kanboard-resources.ts # Recursos informativos
└── prompts/
    └── kanboard-prompts.ts   # Prompts inteligentes
```

### Scripts Disponibles
- `npm run build` - Compilar TypeScript
- `npm run dev` - Desarrollo con recarga automática
- `npm run start` - Ejecutar servidor compilado
- `npm run test` - Ejecutar pruebas
- `npm run lint` - Linter de código

## Seguridad

- ✅ Validación de entrada con Zod
- ✅ Manejo seguro de errores
- ✅ Variables de entorno para credenciales
- ✅ Tipado estricto de TypeScript

## Licencia

MIT

## Contribuir

1. Fork el repositorio
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request