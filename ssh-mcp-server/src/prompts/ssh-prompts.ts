// Prompts para administración SSH guiada

export const sshPromptDefinitions = [
  {
    name: 'ssh_server_health_check',
    description: 'Realizar chequeo completo de salud del servidor SSH',
    arguments: [
      {
        name: 'connectionId',
        description: 'ID de la conexión SSH activa',
        required: true
      },
      {
        name: 'includeProcesses',
        description: 'Incluir análisis de procesos en el chequeo',
        required: false
      }
    ]
  },
  {
    name: 'ssh_security_audit',
    description: 'Realizar auditoría básica de seguridad del servidor',
    arguments: [
      {
        name: 'connectionId',
        description: 'ID de la conexión SSH activa',
        required: true
      }
    ]
  },
  {
    name: 'ssh_log_analysis',
    description: 'Analizar logs del sistema para detectar problemas',
    arguments: [
      {
        name: 'connectionId',
        description: 'ID de la conexión SSH activa',
        required: true
      },
      {
        name: 'logType',
        description: 'Tipo de logs a analizar (system, auth, application)',
        required: false
      }
    ]
  },
  {
    name: 'ssh_disk_cleanup',
    description: 'Guía para limpieza de espacio en disco',
    arguments: [
      {
        name: 'connectionId',
        description: 'ID de la conexión SSH activa',
        required: true
      }
    ]
  },
  {
    name: 'ssh_backup_verification',
    description: 'Verificar estado y configuración de backups',
    arguments: [
      {
        name: 'connectionId',
        description: 'ID de la conexión SSH activa',
        required: true
      }
    ]
  }
];

export class SSHPrompts {
  
  // Chequeo de salud del servidor
  static async generateHealthCheck(connectionId: string, includeProcesses: boolean = false) {
    const commands = [
      "# 🏥 CHEQUEO DE SALUD DEL SERVIDOR SSH",
      "echo '=== INFORMACIÓN BÁSICA DEL SISTEMA ==='",
      "",
      "# Obtener información del hostname y sistema operativo",
      "echo '📋 Hostname y SO:'",
      "hostname && uname -a",
      "",
      "# Verificar tiempo de actividad",
      "echo '⏱️ Tiempo de actividad:'",
      "uptime",
      "",
      "# Verificar uso de memoria",
      "echo '💾 Uso de memoria:'",
      "free -h",
      "",
      "# Verificar uso de disco",
      "echo '💿 Uso de disco:'",
      "df -h",
      "",
      "# Verificar carga del sistema",
      "echo '📊 Carga del sistema:'",
      "cat /proc/loadavg",
      "",
      "# Verificar servicios críticos",
      "echo '🔧 Servicios críticos:'",
      "systemctl status ssh sshd 2>/dev/null || service ssh status 2>/dev/null || service sshd status 2>/dev/null",
      ""
    ];

    if (includeProcesses) {
      commands.push(
        "# Verificar procesos que más CPU consumen",
        "echo '🔥 Top 10 procesos por CPU:'",
        "ps aux --sort=-%cpu | head -11",
        "",
        "# Verificar procesos que más memoria consumen", 
        "echo '🧠 Top 10 procesos por memoria:'",
        "ps aux --sort=-%mem | head -11",
        ""
      );
    }

    commands.push(
      "# Verificar conectividad de red básica",
      "echo '🌐 Conectividad de red:'",
      "ping -c 3 8.8.8.8 2>/dev/null && echo 'Internet: ✅ OK' || echo 'Internet: ❌ Sin conexión'",
      "",
      "echo '✅ Chequeo de salud completado'"
    );

    return {
      connectionId,
      name: 'Chequeo de Salud del Servidor',
      description: 'Script completo para verificar el estado general del servidor SSH',
      commands: commands.join('\n'),
      estimatedTime: '2-3 minutos',
      safetyLevel: 'Seguro - Solo lectura'
    };
  }

  // Auditoría básica de seguridad
  static async generateSecurityAudit(connectionId: string) {
    const commands = [
      "# 🔒 AUDITORÍA BÁSICA DE SEGURIDAD SSH",
      "echo '=== AUDITORÍA DE SEGURIDAD DEL SERVIDOR ==='",
      "",
      "# Verificar configuración SSH",
      "echo '🔐 Configuración SSH:'",
      "grep -E '^(Port|PermitRootLogin|PasswordAuthentication|PubkeyAuthentication)' /etc/ssh/sshd_config 2>/dev/null || echo 'No se puede acceder a configuración SSH'",
      "",
      "# Verificar usuarios del sistema",
      "echo '👥 Usuarios del sistema:'",
      "cat /etc/passwd | grep '/bin/bash\\|/bin/sh' | wc -l && echo 'usuarios con shell'",
      "",
      "# Verificar últimos logins",
      "echo '📝 Últimos accesos:'",
      "last -n 10 2>/dev/null || echo 'No se puede acceder a logs de acceso'",
      "",
      "# Verificar procesos de red",
      "echo '🌐 Servicios de red activos:'",
      "netstat -tlnp 2>/dev/null | grep LISTEN | head -10 || ss -tlnp | grep LISTEN | head -10",
      "",
      "# Verificar archivos con permisos especiales",
      "echo '⚠️ Archivos SUID/SGID (muestra limitada):'",
      "find /usr -type f \\( -perm -4000 -o -perm -2000 \\) 2>/dev/null | head -5",
      "",
      "echo '✅ Auditoría de seguridad completada'"
    ];

    return {
      connectionId,
      name: 'Auditoría de Seguridad',
      description: 'Verificación básica de configuración de seguridad del servidor',
      commands: commands.join('\n'),
      estimatedTime: '1-2 minutos',
      safetyLevel: 'Seguro - Solo lectura',
      warnings: ['Algunos comandos pueden requerir permisos especiales', 'La información mostrada puede estar limitada por permisos']
    };
  }

  // Análisis de logs
  static async generateLogAnalysis(connectionId: string, logType: string = 'system') {
    let commands: string[] = [];

    if (logType === 'auth') {
      commands = [
        "# 🔍 ANÁLISIS DE LOGS DE AUTENTICACIÓN",
        "echo '=== ANÁLISIS DE LOGS DE AUTENTICACIÓN ==='",
        "",
        "# Verificar intentos de login SSH",
        "echo '🔐 Últimos intentos de login SSH:'",
        "grep 'sshd' /var/log/auth.log 2>/dev/null | tail -10 || grep 'sshd' /var/log/secure 2>/dev/null | tail -10 || echo 'No se pueden acceder a logs de autenticación'",
        "",
        "# Buscar intentos fallidos",
        "echo '❌ Intentos de login fallidos:'",
        "grep 'Failed password' /var/log/auth.log 2>/dev/null | tail -5 || grep 'Failed password' /var/log/secure 2>/dev/null | tail -5 || echo 'No hay registros de fallos recientes'",
        ""
      ];
    } else if (logType === 'application') {
      commands = [
        "# 📱 ANÁLISIS DE LOGS DE APLICACIONES",
        "echo '=== ANÁLISIS DE LOGS DE APLICACIONES ==='",
        "",
        "# Verificar logs de aplicaciones",
        "echo '📋 Logs de aplicaciones en /var/log:'",
        "ls -la /var/log/*.log 2>/dev/null | head -10",
        "",
        "# Buscar errores recientes",
        "echo '⚠️ Errores recientes en syslog:'",
        "grep -i error /var/log/syslog 2>/dev/null | tail -5 || echo 'No se puede acceder a syslog'",
        ""
      ];
    } else {
      commands = [
        "# 📊 ANÁLISIS DE LOGS DEL SISTEMA",
        "echo '=== ANÁLISIS DE LOGS DEL SISTEMA ==='",
        "",
        "# Verificar mensajes del sistema",
        "echo '📋 Últimos mensajes del sistema:'",
        "tail -10 /var/log/messages 2>/dev/null || tail -10 /var/log/syslog 2>/dev/null || echo 'No se puede acceder a logs del sistema'",
        "",
        "# Verificar mensajes del kernel",
        "echo '🔧 Últimos mensajes del kernel:'",
        "dmesg | tail -10 2>/dev/null || echo 'No se puede acceder a dmesg'",
        "",
        "# Verificar espacio de logs",
        "echo '💾 Espacio usado por logs:'",
        "du -sh /var/log 2>/dev/null || echo 'No se puede calcular tamaño de logs'",
        ""
      ];
    }

    commands.push("echo '✅ Análisis de logs completado'");

    return {
      connectionId,
      name: `Análisis de Logs - ${logType}`,
      description: `Análisis de logs del tipo ${logType} para detectar problemas o patrones`,
      commands: commands.join('\n'),
      estimatedTime: '1-2 minutos',
      safetyLevel: 'Seguro - Solo lectura'
    };
  }

  // Guía de limpieza de disco
  static async generateDiskCleanup(connectionId: string) {
    const commands = [
      "# 🧹 GUÍA DE LIMPIEZA DE DISCO",
      "echo '=== ANÁLISIS PARA LIMPIEZA DE DISCO ==='",
      "",
      "# Verificar uso actual de disco",
      "echo '💿 Uso actual de disco:'",
      "df -h",
      "",
      "# Encontrar directorios que más espacio ocupan",
      "echo '📊 Directorios que más espacio ocupan:'",
      "du -sh /* 2>/dev/null | sort -hr | head -10",
      "",
      "# Verificar logs grandes",
      "echo '📋 Archivos de log grandes:'",
      "find /var/log -type f -size +10M 2>/dev/null || echo 'No hay logs grandes encontrados'",
      "",
      "# Verificar archivos temporales",
      "echo '🗂️ Archivos temporales:'",
      "du -sh /tmp /var/tmp 2>/dev/null || echo 'No se puede acceder a directorios temporales'",
      "",
      "# Verificar cache de paquetes",
      "echo '📦 Cache de paquetes:'",
      "du -sh /var/cache/apt 2>/dev/null || du -sh /var/cache/yum 2>/dev/null || echo 'No se encontró cache de paquetes'",
      "",
      "echo '⚠️ RECOMENDACIONES PARA LIMPIEZA:'",
      "echo '1. Rotar/comprimir logs grandes en /var/log'",
      "echo '2. Limpiar archivos temporales en /tmp'", 
      "echo '3. Limpiar cache de paquetes si es seguro'",
      "echo '4. Revisar directorios de usuarios para archivos innecesarios'",
      "",
      "echo '✅ Análisis de limpieza completado'"
    ];

    return {
      connectionId,
      name: 'Guía de Limpieza de Disco',
      description: 'Análisis de uso de disco y recomendaciones para liberación de espacio',
      commands: commands.join('\n'),
      estimatedTime: '2-3 minutos',
      safetyLevel: 'Seguro - Solo análisis',
      warnings: ['No se ejecutan comandos de limpieza automáticamente', 'Revisar recomendaciones antes de aplicar cambios']
    };
  }

  // Verificación de backups
  static async generateBackupVerification(connectionId: string) {
    const commands = [
      "# 💾 VERIFICACIÓN DE BACKUPS",
      "echo '=== VERIFICACIÓN DE ESTADO DE BACKUPS ==='",
      "",
      "# Buscar directorios comunes de backup",
      "echo '📁 Directorios de backup encontrados:'",
      "find / -maxdepth 3 -type d -name '*backup*' 2>/dev/null || echo 'No se encontraron directorios de backup evidentes'",
      "",
      "# Verificar cron jobs relacionados con backup", 
      "echo '⏰ Tareas programadas (cron):'",
      "crontab -l 2>/dev/null | grep -i backup || echo 'No hay tareas de backup en crontab del usuario actual'",
      "",
      "# Buscar scripts de backup",
      "echo '📝 Scripts de backup encontrados:'",
      "find /home /opt /usr/local -name '*backup*' -type f 2>/dev/null | head -5 || echo 'No se encontraron scripts de backup'",
      "",
      "# Verificar espacio disponible para backups",
      "echo '💿 Espacio disponible en sistema:'", 
      "df -h | grep -E '(backup|home|var)'",
      "",
      "# Verificar procesos de backup activos",
      "echo '🔄 Procesos de backup activos:'",
      "ps aux | grep -i backup | grep -v grep || echo 'No hay procesos de backup activos'",
      "",
      "echo '⚠️ RECOMENDACIONES:'",
      "echo '1. Configurar backups automatizados si no existen'",
      "echo '2. Verificar que los backups se estén ejecutando correctamente'",
      "echo '3. Probar restauración de backups periódicamente'",
      "echo '4. Mantener backups en ubicación externa al servidor'",
      "",
      "echo '✅ Verificación de backups completada'"
    ];

    return {
      connectionId,
      name: 'Verificación de Backups',
      description: 'Verificación del estado y configuración de sistemas de backup',
      commands: commands.join('\n'),
      estimatedTime: '2-3 minutos',
      safetyLevel: 'Seguro - Solo lectura'
    };
  }
}