# 🐳 Docker MCP Server

Servidor MCP (Model Context Protocol) para gestión completa de contenedores Docker, monitoreo de servicios, logs y orquestación básica.

## 🌟 Características

- **Gestión de Contenedores**: Crear, iniciar, detener, eliminar contenedores
- **Monitoreo en Tiempo Real**: Estadísticas de CPU, memoria y red
- **Gestión de Imágenes**: Listar, descargar y administrar imágenes Docker
- **Logs y Métricas**: Acceso a logs de contenedores con filtros
- **Recursos del Sistema**: Información detallada sobre el uso de recursos
- **Prompts Inteligentes**: Guías interactivas para tareas comunes
- **Auditoría Completa**: Registro de todas las operaciones realizadas

## 🛠️ Herramientas Disponibles

### Gestión de Contenedores
- `docker_list_containers` - Lista todos los contenedores
- `docker_container_action` - Ejecuta acciones (start/stop/restart/remove)
- `docker_create_container` - Crea nuevos contenedores
- `docker_container_logs` - Obtiene logs de contenedores
- `docker_container_stats` - Estadísticas en tiempo real

### Gestión de Imágenes
- `docker_list_images` - Lista todas las imágenes
- `docker_pull_image` - Descarga imágenes de Docker Hub

### Sistema
- `docker_system_info` - Información general del sistema Docker

## 📊 Recursos Informativos

- `docker://system/overview` - Resumen del sistema Docker
- `docker://containers/running` - Contenedores en ejecución
- `docker://images/summary` - Resumen de imágenes
- `docker://volumes/list` - Lista de volúmenes
- `docker://networks/list` - Redes configuradas
- `docker://system/disk-usage` - Uso de disco

## 🤖 Prompts de Administración

- `docker_health_check` - Verificación de salud del sistema
- `docker_cleanup` - Limpieza de recursos no utilizados
- `docker_troubleshoot` - Diagnóstico de problemas
- `docker_deploy_stack` - Despliegue de aplicaciones multi-contenedor
- `docker_security_audit` - Auditoría de seguridad

## 📦 Instalación

1. Clonar el repositorio:
```bash
cd docker-mcp-server
```

2. Instalar dependencias:
```bash
npm install
```

3. Compilar TypeScript:
```bash
npm run build
```

4. Configurar en Claude Desktop:
```json
{
  "mcpServers": {
    "docker": {
      "command": "node",
      "args": ["./dist/index.js"],
      "cwd": "/ruta/a/docker-mcp-server"
    }
  }
}
```

## 🚀 Uso

### Listar contenedores
```
Usa la herramienta docker_list_containers para ver todos los contenedores
```

### Crear un contenedor
```
Usa docker_create_container con:
- image: "nginx:latest"
- name: "mi-servidor-web"
- ports: {"80": "8080"}
```

### Ver logs
```
Usa docker_container_logs con:
- containerId: "id-del-contenedor"
- tail: 100
```

### Verificar salud del sistema
```
Usa el prompt docker_health_check con detailed: true
```

## 🔒 Seguridad

- Todas las operaciones son registradas en el archivo de auditoría
- Información sensible es sanitizada en los logs
- Requiere acceso al socket de Docker (`/var/run/docker.sock`)

## 🧪 Testing

```bash
# Ejecutar tests
npm test

# Tests con watch
npm run test:watch
```

## 📝 Estructura del Proyecto

```
docker-mcp-server/
├── src/
│   ├── index.ts              # Punto de entrada
│   ├── tools/
│   │   └── docker-tools.ts   # Herramientas Docker
│   ├── resources/
│   │   └── docker-resources.ts # Recursos informativos
│   ├── prompts/
│   │   └── docker-prompts.ts  # Prompts guiados
│   └── utils/
│       └── audit-logger.ts    # Sistema de auditoría
├── package.json
├── tsconfig.json
└── README.md
```

## 🤝 Contribución

1. Fork el repositorio
2. Crear una rama para tu característica
3. Commit tus cambios
4. Push a la rama
5. Crear un Pull Request

## 📄 Licencia

MIT License

## 🐛 Problemas Conocidos

- Requiere Docker instalado y en ejecución
- El usuario debe tener permisos para acceder al socket de Docker
- En macOS, puede requerir configuración adicional para el socket

## 🚧 Roadmap

- [ ] Soporte para Docker Compose
- [ ] Métricas avanzadas con Prometheus
- [ ] Integración con registros privados
- [ ] Soporte para Kubernetes
- [ ] Dashboard web opcional