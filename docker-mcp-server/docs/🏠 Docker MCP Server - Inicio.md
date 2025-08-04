# 🏠 Docker MCP Server - Documentación

> **Servidor MCP para gestión completa de contenedores Docker**

## 🚀 Inicio Rápido

1. [[📦 Instalación y Configuración]] - Configurar el servidor Docker MCP
2. [[🛠️ Herramientas Disponibles]] - Explorar las herramientas de gestión
3. [[📊 Recursos y Monitoreo]] - Acceder a información del sistema
4. [[🤖 Prompts de Administración]] - Usar asistentes guiados
5. [[🔒 Seguridad y Auditoría]] - Configurar seguridad y logs

## 🎯 Casos de Uso Principales

### Gestión de Contenedores
- Crear y administrar contenedores Docker
- Monitorear estado y rendimiento
- Acceder a logs en tiempo real
- Ejecutar acciones masivas

### Monitoreo del Sistema
- Visualizar uso de recursos (CPU, memoria, disco)
- Analizar estadísticas de contenedores
- Identificar cuellos de botella
- Planificar capacidad

### Mantenimiento y Limpieza
- Limpiar recursos no utilizados
- Optimizar uso de disco
- Auditar seguridad
- Diagnosticar problemas

## 📈 Arquitectura del Sistema

```mermaid
graph TD
    A[Claude] -->|MCP Protocol| B[Docker MCP Server]
    B --> C[Docker API]
    C --> D[Docker Daemon]
    D --> E[Containers]
    D --> F[Images]
    D --> G[Volumes]
    D --> H[Networks]
    
    B --> I[Audit Logger]
    I --> J[Audit Logs]
```

## 🛡️ Características de Seguridad

- **Auditoría Completa**: Todas las operaciones son registradas
- **Sanitización**: Información sensible es ocultada en logs
- **Validación**: Todos los inputs son validados con Zod
- **Timeouts**: Límites de tiempo para operaciones

## 📊 Métricas Disponibles

### Por Contenedor
- CPU utilizado (%)
- Memoria utilizada (MB/%)
- I/O de red (KB/s)
- I/O de disco

### Sistema Global
- Total de contenedores
- Uso total de disco
- Imágenes disponibles
- Redes configuradas

## 🔧 Ejemplos de Uso

### Crear un servidor web
```
Usa docker_create_container con:
{
  "image": "nginx:alpine",
  "name": "mi-web",
  "ports": {"80": "8080"},
  "volumes": {"/mi/sitio": "/usr/share/nginx/html"}
}
```

### Diagnosticar problemas
```
Usa el prompt docker_troubleshoot con:
{
  "containerId": "nombre-del-contenedor"
}
```

### Limpieza del sistema
```
Usa el prompt docker_cleanup con:
{
  "aggressive": false
}
```

## 🏷️ Tags Principales

#docker #mcp #containers #monitoring #devops

---

**Última actualización**: `= date(now)`