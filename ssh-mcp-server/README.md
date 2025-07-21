# SSH MCP Server

Un servidor MCP (Model Context Protocol) para administración remota de servidores SSH con autenticación segura y capacidades de auditoría.

## 🌟 Características Principales

- **Conexión SSH Segura**: Soporte para autenticación con contraseña y claves SSH
- **Validación de Seguridad**: Capa de seguridad que valida comandos y paths
- **Auditoría Completa**: Registro detallado de todos los comandos ejecutados
- **Administración Guiada**: Prompts pre-configurados para tareas comunes
- **Gestión de Conexiones**: Pool de conexiones SSH con limpieza automática
- **Recursos Informativos**: Acceso a estadísticas y logs de auditoría

## 🛠️ Herramientas Disponibles

### Gestión de Conexiones
- `ssh_connect`: Conectar a servidor SSH remoto
- `ssh_disconnect`: Cerrar conexión SSH
- `ssh_list_connections`: Listar conexiones activas

### Administración del Servidor
- `ssh_execute`: Ejecutar comandos remotos seguros
- `ssh_list_files`: Listar archivos y directorios
- `ssh_system_info`: Obtener información del sistema
- `ssh_transfer_file`: Transferir archivos (upload/download)

## 📊 Recursos Disponibles

- `ssh://connections`: Información de conexiones activas
- `ssh://audit-logs`: Logs de auditoría de comandos
- `ssh://audit-stats`: Estadísticas de uso y actividad
- `ssh://security-guide`: Guía de comandos permitidos y mejores prácticas

## 🤖 Prompts de Administración

- `ssh_server_health_check`: Chequeo completo de salud del servidor
- `ssh_security_audit`: Auditoría básica de seguridad
- `ssh_log_analysis`: Análisis de logs del sistema
- `ssh_disk_cleanup`: Guía para limpieza de espacio en disco
- `ssh_backup_verification`: Verificación de configuración de backups

## 🔐 Características de Seguridad

### Validación de Comandos
- Lista blanca de comandos permitidos
- Detección de patrones peligrosos
- Prevención de inyección de comandos
- Validación de paths (anti path-traversal)

### Auditoría y Monitoreo
- Registro de todos los comandos ejecutados
- Timestamps y información de usuario/host
- Tracking de éxito/fallo de comandos
- Estadísticas de uso agregadas

### Gestión de Conexiones
- Límite máximo de conexiones concurrentes
- Timeouts automáticos para comandos
- Limpieza de conexiones inactivas
- Validación de credenciales SSH

## 📦 Instalación

1. **Clonar el repositorio**:
```bash
git clone <repository-url>
cd ssh-mcp-server
```

2. **Instalar dependencias**:
```bash
npm install
```

3. **Configurar variables de entorno**:
```bash
cp .env.example .env
# Editar .env con tu configuración
```

4. **Compilar TypeScript**:
```bash
npm run build
```

5. **Iniciar el servidor**:
```bash
npm start
```

## ⚙️ Configuración

### Variables de Entorno

```bash
# Configuración de Seguridad
MAX_CONNECTIONS=5
CONNECTION_TIMEOUT=30000
COMMAND_TIMEOUT=60000
MAX_REQUESTS_PER_MINUTE=60

# Configuración de Auditoría
ENABLE_AUDIT_LOG=true
AUDIT_LOG_FILE=ssh-audit.log

# Configuración de Logs
LOG_LEVEL=info
LOG_FORMAT=json
```

### Configuración de Claude Code

Para usar este servidor MCP con Claude Code, añade la siguiente configuración a tu archivo de configuración de Claude:

```json
{
  "mcpServers": {
    "ssh-admin": {
      "command": "node",
      "args": ["/path/to/ssh-mcp-server/dist/index.js"],
      "env": {
        "ENABLE_AUDIT_LOG": "true",
        "MAX_CONNECTIONS": "5"
      }
    }
  }
}
```

## 🚀 Uso Básico

### 1. Conectar a un Servidor SSH

```typescript
// Usando la herramienta ssh_connect
{
  "host": "192.168.1.100",
  "port": 22,
  "username": "admin",
  "privateKey": "-----BEGIN PRIVATE KEY-----\n...",
  "passphrase": "mi-passphrase-opcional"
}
```

### 2. Ejecutar Comandos Seguros

```typescript
// Usando la herramienta ssh_execute
{
  "connectionId": "ssh_1234567890_abcdef123",
  "command": "df -h"
}
```

### 3. Obtener Información del Sistema

```typescript
// Usando la herramienta ssh_system_info
{
  "connectionId": "ssh_1234567890_abcdef123",
  "includeProcesses": true
}
```

### 4. Usar Prompts de Administración

```typescript
// Usando el prompt ssh_server_health_check
{
  "connectionId": "ssh_1234567890_abcdef123",
  "includeProcesses": true
}
```

## 🔍 Comandos Permitidos

### Navegación y Información
- `ls`, `pwd`, `whoami`
- `df`, `free`, `ps`, `top`, `htop`
- `uname`, `lscpu`, `lsblk`

### Operaciones de Archivos
- `cat`, `tail`, `head`, `grep`, `find`
- `chmod`, `chown`, `mkdir`, `rmdir`
- `cp`, `mv`, `rm`

### Archivos Comprimidos
- `tar`, `gzip`, `gunzip`
- `zip`, `unzip`

### Red y Servicios
- `curl`, `wget`, `ping`
- `netstat`, `ss`
- `systemctl`, `service`

## ⚠️ Comandos Bloqueados

Por seguridad, los siguientes tipos de comandos están bloqueados:

- Comandos de escalación de privilegios (`sudo`, `su`)
- Modificación de usuarios (`passwd`, `adduser`, `userdel`)
- Comandos de sistema críticos (`reboot`, `shutdown`, `halt`)
- Redirecciones peligrosas (`>`, `<`, `|`)
- Caracteres de shell peligrosos (`;`, `&`, `$`, `` ` ``)

## 📝 Logs de Auditoría

Todos los comandos ejecutados se registran con la siguiente información:

```json
{
  "timestamp": "2025-01-20T10:30:45.123Z",
  "connectionId": "ssh_1234567890_abcdef123",
  "host": "192.168.1.100",
  "username": "admin",
  "command": "df -h",
  "success": true,
  "executionTime": 245
}
```

## 🧪 Desarrollo

### Ejecutar en Modo Desarrollo

```bash
npm run dev
```

### Ejecutar Tests

```bash
npm test
```

### Linting y Formateo

```bash
npm run lint
npm run format
```

## 🐛 Troubleshooting

### Error: "Conexión SSH fallida"

1. Verificar que el servidor SSH esté corriendo
2. Comprobar credenciales (usuario/contraseña o clave SSH)
3. Verificar conectividad de red
4. Revisar configuración de firewall

### Error: "Comando no permitido"

1. Verificar que el comando esté en la lista de comandos permitidos
2. Revisar que no contenga caracteres o patrones bloqueados
3. Consultar la guía de seguridad del recurso `ssh://security-guide`

### Error: "Máximo de conexiones alcanzado"

1. Listar conexiones activas con `ssh_list_connections`
2. Cerrar conexiones no utilizadas con `ssh_disconnect`
3. Ajustar `MAX_CONNECTIONS` en la configuración

## 🤝 Contribución

1. Fork el repositorio
2. Crear rama de feature (`git checkout -b feature/nueva-caracteristica`)
3. Commit los cambios (`git commit -am 'Añadir nueva característica'`)
4. Push a la rama (`git push origin feature/nueva-caracteristica`)
5. Crear Pull Request

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 🔗 Enlaces Útiles

- [Model Context Protocol Specification](https://modelcontextprotocol.io)
- [Claude Code Documentation](https://docs.anthropic.com/claude-code)
- [SSH2 Library Documentation](https://github.com/mscdex/ssh2)

## ⚡ Rendimiento

- **Conexiones concurrentes**: Hasta 5 por defecto (configurable)
- **Timeout de comandos**: 60 segundos por defecto
- **Cleanup automático**: Conexiones inactivas >5 minutos
- **Buffer de logs**: 100 entradas antes de escribir a disco

## 🛡️ Mejores Prácticas de Seguridad

1. **Usar autenticación con claves SSH** en lugar de contraseñas
2. **Limitar permisos del usuario SSH** en el servidor remoto
3. **Revisar logs de auditoría** regularmente
4. **Mantener actualizadas las dependencias** del servidor MCP
5. **Configurar rate limiting** apropiado para el entorno
6. **Usar conexiones SSH cifradas** (el servidor las requiere por defecto)