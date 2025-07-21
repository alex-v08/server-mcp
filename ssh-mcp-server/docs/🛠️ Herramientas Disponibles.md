# 🛠️ Herramientas Disponibles

> **7 herramientas SSH seguras para administración remota**

## 🎯 Resumen de Herramientas

```dataview
TABLE
  herramienta as "Herramienta",
  descripcion as "Descripción",
  seguridad as "Nivel Seguridad"
FROM "docs"
WHERE tipo = "herramienta-ssh"
SORT herramienta ASC
```

## 🔗 Gestión de Conexiones

### ssh_connect
> **Conectar a servidor SSH remoto con credenciales seguras**

#### Parámetros
```json
{
  "host": "string",           // IP o hostname (requerido)
  "port": "number",           // Puerto SSH (default: 22)
  "username": "string",       // Usuario SSH (requerido)
  "password": "string",       // Contraseña (opcional)
  "privateKey": "string",     // Clave SSH privada (opcional)
  "passphrase": "string"      // Passphrase para clave (opcional)
}
```

#### Ejemplo de Uso
```typescript
// Conexión con clave SSH
{
  "host": "192.168.1.100",
  "port": 22,
  "username": "admin",
  "privateKey": "-----BEGIN PRIVATE KEY-----\nMIIEvQ...",
  "passphrase": "mi-clave-secreta"
}

// Conexión con contraseña
{
  "host": "server.empresa.com",
  "username": "usuario",
  "password": "contraseña-segura"
}
```

#### Respuesta
```json
{
  "success": true,
  "connectionId": "ssh_1642678890_abc123def",
  "message": "Conectado exitosamente a admin@192.168.1.100:22",
  "host": "192.168.1.100",
  "username": "admin",
  "port": 22
}
```

### ssh_disconnect
> **Cerrar conexión SSH específica**

#### Parámetros
```json
{
  "connectionId": "string"    // ID de conexión a cerrar (requerido)
}
```

#### Ejemplo
```typescript
{
  "connectionId": "ssh_1642678890_abc123def"
}
```

### ssh_list_connections
> **Listar todas las conexiones SSH activas**

#### Sin parámetros
```json
{}
```

#### Respuesta
```json
{
  "success": true,
  "connections": [
    {
      "id": "ssh_1642678890_abc123def",
      "host": "192.168.1.100",
      "username": "admin",
      "port": 22,
      "isConnected": true,
      "createdAt": "2024-01-20T10:30:00Z",
      "lastUsed": "2024-01-20T10:35:00Z"
    }
  ],
  "count": 1
}
```

## ⚡ Ejecución de Comandos

### ssh_execute
> **Ejecutar comandos remotos seguros con validación**

#### Parámetros
```json
{
  "connectionId": "string",   // ID de conexión (requerido)
  "command": "string",        // Comando a ejecutar (requerido)
  "timeout": "number"         // Timeout en ms (opcional)
}
```

#### Ejemplos de Comandos Seguros
```bash
# Información del sistema
"uname -a"
"df -h"
"free -m"
"ps aux"

# Navegación de archivos
"ls -la /home"
"pwd"
"cat /etc/hostname"

# Servicios
"systemctl status nginx"
"service apache2 status"

# Red
"ping -c 3 google.com"
"netstat -tlnp"
```

#### Respuesta
```json
{
  "success": true,
  "command": "df -h",
  "stdout": "Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        20G  12G  7.2G  62% /",
  "stderr": "",
  "exitCode": 0,
  "executionTime": 245,
  "timestamp": "2024-01-20T10:30:45Z",
  "readOnly": true
}
```

## 📁 Gestión de Archivos

### ssh_list_files
> **Listar archivos y directorios con detalles opcionales**

#### Parámetros
```json
{
  "connectionId": "string",   // ID de conexión (requerido)
  "path": "string",          // Ruta a listar (default: "/")
  "details": "boolean"       // Mostrar detalles (default: false)
}
```

#### Ejemplos
```typescript
// Listado simple
{
  "connectionId": "ssh_1642678890_abc123def",
  "path": "/home/admin"
}

// Listado detallado
{
  "connectionId": "ssh_1642678890_abc123def",
  "path": "/var/log",
  "details": true
}
```

#### Respuesta Detallada
```json
{
  "success": true,
  "path": "/var/log",
  "files": [
    {
      "permissions": "drwxr-xr-x",
      "links": "2",
      "owner": "root",
      "group": "root",
      "size": 4096,
      "date": "Jan 20 10:30",
      "name": "nginx",
      "type": "directory"
    }
  ],
  "count": 15,
  "executionTime": 180
}
```

### ssh_transfer_file
> **Transferir archivos entre local y remoto (SFTP)**

#### Parámetros
```json
{
  "connectionId": "string",   // ID de conexión (requerido)
  "operation": "upload|download", // Tipo de transferencia (requerido)
  "localPath": "string",      // Ruta archivo local (requerido)
  "remotePath": "string"      // Ruta archivo remoto (requerido)
}
```

#### Ejemplos
```typescript
// Subir archivo
{
  "connectionId": "ssh_1642678890_abc123def",
  "operation": "upload",
  "localPath": "/home/user/config.txt",
  "remotePath": "/etc/app/config.txt"
}

// Descargar archivo
{
  "connectionId": "ssh_1642678890_abc123def",
  "operation": "download",
  "remotePath": "/var/log/app.log",
  "localPath": "/home/user/downloads/app.log"
}
```

## 📊 Información del Sistema

### ssh_system_info
> **Obtener información completa del sistema remoto**

#### Parámetros
```json
{
  "connectionId": "string",   // ID de conexión (requerido)
  "includeProcesses": "boolean" // Incluir top procesos (default: false)
}
```

#### Ejemplo
```typescript
{
  "connectionId": "ssh_1642678890_abc123def",
  "includeProcesses": true
}
```

#### Respuesta Completa
```json
{
  "success": true,
  "systemInfo": {
    "hostname": "server-web-01",
    "platform": "Linux server-web-01 5.4.0-74-generic x86_64",
    "uptime": "up 15 days, 3:24, 2 users, load average: 0.15, 0.12, 0.09",
    "memory": {
      "total": "8.0G",
      "used": "3.2G", 
      "free": "1.1G",
      "available": "4.5G"
    },
    "disk": [
      {
        "filesystem": "/dev/sda1",
        "size": "20G",
        "used": "12G",
        "available": "7.2G",
        "usePercent": "62%",
        "mountpoint": "/"
      }
    ],
    "loadAverage": ["0.15", "0.12", "0.09"],
    "processes": [
      {
        "user": "root",
        "pid": "1234",
        "cpu": "2.5",
        "memory": "1.8",
        "command": "nginx: master process"
      }
    ],
    "timestamp": "2024-01-20T10:30:45Z"
  },
  "executionTime": 1250
}
```

## 🔐 Características de Seguridad

### Comandos Permitidos por Categoría

#### 📂 Navegación y Archivos
```bash
ls, pwd, cd, whoami
cat, tail, head, grep, find
chmod, chown, mkdir, rmdir, cp, mv, rm
```

#### 💻 Sistema e Información
```bash
df, free, ps, top, htop
uname, lscpu, lsblk, mount
systemctl, service
```

#### 🌐 Red
```bash
ping, curl, wget
netstat, ss
```

#### 📦 Archivos Comprimidos
```bash
tar, gzip, gunzip
zip, unzip
```

### Validaciones de Seguridad

> [!warning] Comandos Bloqueados
> - Escalación de privilegios (`sudo`, `su`)
> - Modificación de usuarios (`passwd`, `adduser`)
> - Comandos de sistema (`reboot`, `shutdown`)
> - Redirecciones peligrosas (`>`, `|`, `;`)

> [!info] Validaciones Activas
> - ✅ Lista blanca de comandos
> - ✅ Detección de patrones peligrosos
> - ✅ Validación de paths
> - ✅ Límites de longitud de comando
> - ✅ Auditoría completa

## 📈 Métricas y Rendimiento

### Límites por Defecto
- **Conexiones concurrentes**: 5
- **Timeout de comandos**: 60 segundos
- **Timeout de conexión**: 30 segundos
- **Requests por minuto**: 60

### Optimización
```typescript
// Comandos de solo lectura (más rápidos)
const readOnlyCommands = [
  'ls', 'pwd', 'whoami', 'df', 'free', 'ps',
  'cat', 'tail', 'head', 'grep', 'find',
  'uname', 'lscpu', 'netstat', 'ping'
];
```

## 🔗 Enlaces Relacionados

- [[🔐 Capa de Seguridad]] - Detalles de validación
- [[📝 Logs y Auditoría]] - Sistema de trazabilidad
- [[🤖 Prompts de Administración]] - Herramientas guiadas
- [[💡 Casos de Uso Comunes]] - Ejemplos prácticos

## 🏷️ Tags

#herramientas #ssh #comandos #seguridad #auditoria #sftp #sistema

---

> [!tip] Uso Recomendado
> 1. **Conectar** con `ssh_connect`
> 2. **Explorar** con `ssh_list_files` y `ssh_system_info`
> 3. **Administrar** con `ssh_execute`
> 4. **Desconectar** con `ssh_disconnect`