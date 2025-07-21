# 🤖 Prompts de Administración

> **5 asistentes inteligentes para administración SSH guiada**

## 🎯 Resumen de Prompts

```dataview
TABLE
  prompt as "Prompt",
  descripcion as "Descripción",
  tiempo as "Tiempo Est."
FROM "docs"
WHERE tipo = "prompt-ssh"
SORT prompt ASC
```

## 🏥 ssh_server_health_check

> **Chequeo completo de salud del servidor SSH**

### Descripción
Realiza una verificación integral del estado del servidor, incluyendo sistema operativo, memoria, disco, servicios y opcionalmente procesos.

### Parámetros
```json
{
  "connectionId": "string",      // ID de conexión SSH (requerido)
  "includeProcesses": "boolean"  // Incluir análisis de procesos (opcional)
}
```

### Comandos Ejecutados
```bash
# Información básica del sistema
hostname && uname -a
uptime

# Recursos del sistema
free -h                    # Memoria
df -h                     # Disco
cat /proc/loadavg         # Carga del sistema

# Servicios críticos
systemctl status ssh sshd

# Conectividad básica
ping -c 3 8.8.8.8

# Si includeProcesses = true:
ps aux --sort=-%cpu | head -11    # Top CPU
ps aux --sort=-%mem | head -11    # Top Memory
```

### Ejemplo de Uso
```typescript
{
  "connectionId": "ssh_1642678890_abc123def",
  "includeProcesses": true
}
```

### Resultado Esperado
```
🏥 CHEQUEO DE SALUD DEL SERVIDOR SSH
=== INFORMACIÓN BÁSICA DEL SISTEMA ===

📋 Hostname y SO:
server-web-01
Linux server-web-01 5.4.0-74-generic x86_64

⏱️ Tiempo de actividad:
up 15 days, 3:24, 2 users, load average: 0.15, 0.12, 0.09

💾 Uso de memoria:
              total        used        free      shared
Mem:           8.0G        3.2G        1.1G        245M

💿 Uso de disco:
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda1        20G   12G  7.2G  62% /

🔧 Servicios críticos:
● ssh.service - OpenBSD Secure Shell server
   Active: active (running)

🌐 Conectividad de red:
Internet: ✅ OK

✅ Chequeo de salud completado
```

### Métricas de Salud
- **Tiempo estimado**: 2-3 minutos
- **Nivel de seguridad**: Seguro - Solo lectura
- **Comandos ejecutados**: 6-8 comandos

## 🔒 ssh_security_audit

> **Auditoría básica de configuración de seguridad**

### Descripción
Examina la configuración SSH, usuarios del sistema, últimos accesos y servicios de red para identificar posibles problemas de seguridad.

### Parámetros
```json
{
  "connectionId": "string"  // ID de conexión SSH (requerido)
}
```

### Comandos Ejecutados
```bash
# Configuración SSH
grep -E '^(Port|PermitRootLogin|PasswordAuthentication)' /etc/ssh/sshd_config

# Usuarios del sistema
cat /etc/passwd | grep '/bin/bash\|/bin/sh' | wc -l

# Últimos accesos
last -n 10

# Servicios de red activos
netstat -tlnp | grep LISTEN | head -10

# Archivos con permisos especiales
find /usr -type f \( -perm -4000 -o -perm -2000 \) | head -5
```

### Resultado Esperado
```
🔒 AUDITORÍA BÁSICA DE SEGURIDAD SSH
=== AUDITORÍA DE SEGURIDAD DEL SERVIDOR ===

🔐 Configuración SSH:
Port 22
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes

👥 Usuarios del sistema:
5 usuarios con shell

📝 Últimos accesos:
admin    pts/0    192.168.1.50   Fri Jan 20 10:30
admin    pts/0    192.168.1.50   Thu Jan 19 14:20

🌐 Servicios de red activos:
tcp 0.0.0.0:22    sshd
tcp 0.0.0.0:80    nginx
tcp 0.0.0.0:443   nginx

⚠️ Archivos SUID/SGID:
/usr/bin/sudo
/usr/bin/passwd

✅ Auditoría de seguridad completada
```

### Indicadores de Seguridad
- **Puerto SSH no estándar**: ⚠️ Revisar si es intencional
- **Root login deshabilitado**: ✅ Buena práctica
- **Autenticación por clave**: ✅ Recomendado
- **Servicios mínimos**: ✅ Menor superficie de ataque

## 📋 ssh_log_analysis

> **Análisis de logs del sistema para detectar problemas**

### Descripción
Examina diferentes tipos de logs del sistema (autenticación, aplicación, sistema) para identificar errores, patrones anómalos o problemas.

### Parámetros
```json
{
  "connectionId": "string",  // ID de conexión SSH (requerido)
  "logType": "string"       // Tipo: "system", "auth", "application"
}
```

### Tipos de Análisis

#### System Logs
```bash
# Mensajes del sistema
tail -10 /var/log/messages || tail -10 /var/log/syslog

# Mensajes del kernel
dmesg | tail -10

# Espacio usado por logs
du -sh /var/log
```

#### Auth Logs
```bash
# Intentos de login SSH
grep 'sshd' /var/log/auth.log | tail -10

# Intentos fallidos
grep 'Failed password' /var/log/auth.log | tail -5
```

#### Application Logs
```bash
# Logs de aplicaciones
ls -la /var/log/*.log | head -10

# Errores recientes
grep -i error /var/log/syslog | tail -5
```

### Ejemplo de Uso
```typescript
// Análisis de logs de autenticación
{
  "connectionId": "ssh_1642678890_abc123def",
  "logType": "auth"
}
```

### Patrones a Detectar
- **Intentos de fuerza bruta**: Múltiples fallos de login
- **Errores de aplicación**: Patrones de error repetitivos
- **Problemas de hardware**: Mensajes del kernel
- **Espacio de logs**: Logs que consumen mucho espacio

## 🧹 ssh_disk_cleanup

> **Análisis y recomendaciones para liberación de espacio**

### Descripción
Analiza el uso de disco, identifica directorios grandes, archivos temporales y cache que pueden ser limpiados de forma segura.

### Parámetros
```json
{
  "connectionId": "string"  // ID de conexión SSH (requerido)
}
```

### Análisis Realizado
```bash
# Uso actual de disco
df -h

# Directorios que más espacio ocupan
du -sh /* | sort -hr | head -10

# Archivos de log grandes
find /var/log -type f -size +10M

# Archivos temporales
du -sh /tmp /var/tmp

# Cache de paquetes
du -sh /var/cache/apt || du -sh /var/cache/yum
```

### Resultado y Recomendaciones
```
🧹 GUÍA DE LIMPIEZA DE DISCO
=== ANÁLISIS PARA LIMPIEZA DE DISCO ===

💿 Uso actual de disco:
/dev/sda1        20G   12G  7.2G  62% /

📊 Directorios que más espacio ocupan:
4.2G  /var
2.1G  /usr
1.8G  /home
1.2G  /opt

📋 Archivos de log grandes:
/var/log/nginx/access.log (150M)
/var/log/app.log (89M)

🗂️ Archivos temporales:
/tmp: 245M
/var/tmp: 67M

📦 Cache de paquetes:
/var/cache/apt: 892M

⚠️ RECOMENDACIONES PARA LIMPIEZA:
1. Rotar/comprimir logs grandes en /var/log
2. Limpiar archivos temporales en /tmp
3. Limpiar cache de paquetes si es seguro
4. Revisar directorios de usuarios

✅ Análisis de limpieza completado
```

### Comandos de Limpieza Sugeridos
```bash
# NO ejecutados automáticamente
sudo logrotate -f /etc/logrotate.conf
sudo apt-get clean  # o yum clean all
sudo rm -rf /tmp/*
sudo find /var/log -name "*.log.1" -delete
```

## 💾 ssh_backup_verification

> **Verificación de configuración y estado de backups**

### Descripción
Examina la configuración de backups del sistema, busca scripts de backup, verifica tareas programadas y evalúa el estado general del sistema de backups.

### Parámetros
```json
{
  "connectionId": "string"  // ID de conexión SSH (requerido)
}
```

### Verificaciones Realizadas
```bash
# Directorios de backup
find / -maxdepth 3 -type d -name '*backup*'

# Tareas programadas
crontab -l | grep -i backup

# Scripts de backup
find /home /opt /usr/local -name '*backup*' -type f | head -5

# Espacio disponible
df -h | grep -E '(backup|home|var)'

# Procesos activos
ps aux | grep -i backup | grep -v grep
```

### Evaluación de Backup
```
💾 VERIFICACIÓN DE BACKUPS
=== VERIFICACIÓN DE ESTADO DE BACKUPS ===

📁 Directorios de backup encontrados:
/opt/backups
/home/admin/backup-scripts

⏰ Tareas programadas (cron):
0 2 * * * /opt/backups/daily-backup.sh
0 3 * * 0 /opt/backups/weekly-backup.sh

📝 Scripts de backup encontrados:
/opt/backups/daily-backup.sh
/opt/backups/mysql-backup.sh
/home/admin/backup-scripts/sync-remote.sh

💿 Espacio disponible:
/dev/sda2       100G   45G   50G  48% /backup

🔄 Procesos de backup activos:
Ninguno ejecutándose actualmente

⚠️ RECOMENDACIONES:
1. Configurar backups automatizados si no existen
2. Verificar que se ejecuten correctamente
3. Probar restauración periódicamente
4. Mantener backups en ubicación externa

✅ Verificación de backups completada
```

### Estados del Sistema de Backup
- **✅ Configurado y Activo**: Scripts + cron + espacio
- **⚠️ Parcialmente Configurado**: Solo algunos componentes
- **❌ Sin Configurar**: No se encontraron backups
- **🔧 Requiere Atención**: Problemas detectados

## 🎯 Uso de Prompts con Claude Code

### Invocación Directa
```
Ejecutar chequeo de salud en mi servidor con conexión ssh_123456789
```

### Invocación con Parámetros
```
Hacer auditoría de seguridad del servidor SSH con ID de conexión ssh_123456789
```

### Invocación Contextual
```
Mi servidor parece lento, ¿puedes hacer un análisis completo incluyendo procesos?
```

## 📊 Comparación de Prompts

| Prompt | Duración | Seguridad | Comandos | Ideal Para |
|--------|----------|-----------|----------|------------|
| health_check | 2-3 min | Solo lectura | 6-8 | Monitoreo general |
| security_audit | 1-2 min | Solo lectura | 5-6 | Revisión seguridad |
| log_analysis | 1-2 min | Solo lectura | 3-5 | Troubleshooting |
| disk_cleanup | 2-3 min | Solo análisis | 5-7 | Gestión espacio |
| backup_verification | 2-3 min | Solo lectura | 5-6 | Validar backups |

## 🔗 Enlaces Relacionados

- [[🛠️ Herramientas Disponibles]] - Herramientas base
- [[💡 Casos de Uso Comunes]] - Ejemplos prácticos
- [[📝 Logs y Auditoría]] - Sistema de trazabilidad
- [[🔐 Capa de Seguridad]] - Validaciones de seguridad

## 🏷️ Tags

#prompts #administracion #ssh #automatizacion #monitoreo #seguridad #backups #logs

---

> [!success] Administración Inteligente
> Los prompts proporcionan scripts pre-configurados y seguros para las tareas más comunes de administración de servidores.