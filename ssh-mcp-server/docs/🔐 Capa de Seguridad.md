# 🔐 Capa de Seguridad

> **Sistema integral de validación y protección para SSH MCP Server**

## 🛡️ Arquitectura de Seguridad

```mermaid
graph TD
    A[Comando SSH] --> B[SecurityValidator]
    B --> C{Comando Permitido?}
    C -->|No| D[❌ Rechazar]
    C -->|Sí| E{Patrones Peligrosos?}
    E -->|Sí| D
    E -->|No| F{Path Válido?}
    F -->|No| D
    F -->|Sí| G[✅ Ejecutar]
    G --> H[AuditLogger]
    H --> I[Log Completo]
```

## 🔍 Validaciones Implementadas

### 1. Lista Blanca de Comandos

#### Comandos Permitidos por Categoría

```typescript
// Navegación y información básica
navigation: ['ls', 'pwd', 'cd', 'whoami']

// Información del sistema
systemInfo: ['df', 'free', 'ps', 'top', 'htop', 'uname', 'lscpu', 'lsblk']

// Operaciones de archivos (lectura)
fileRead: ['cat', 'tail', 'head', 'grep', 'find']

// Gestión de archivos
fileManagement: ['chmod', 'chown', 'mkdir', 'rmdir', 'cp', 'mv', 'rm']

// Archivos comprimidos
archives: ['tar', 'gzip', 'gunzip', 'zip', 'unzip']

// Red
network: ['curl', 'wget', 'ping', 'netstat', 'ss']

// Servicios
services: ['systemctl', 'service']

// Montaje de discos
mount: ['mount', 'umount']
```

#### Implementación
```typescript
static validateCommand(command: string): void {
  const baseCommand = command.trim().split(' ')[0];
  
  if (!this.config.allowedCommands.includes(baseCommand)) {
    throw new Error(`Comando no permitido: ${baseCommand}`);
  }
}
```

### 2. Detección de Patrones Peligrosos

#### Patrones Bloqueados

```typescript
const dangerousPatterns = [
  /[;&|`$()]/,     // Caracteres de shell peligrosos
  /\.\./,          // Path traversal  
  /\/dev\/null/,   // Redirecciones peligrosas
  />/,             // Redirecciones de salida
  /<[^>]*>/,       // Redirecciones de entrada
  /sudo/i,         // Comandos de escalación
  /su\s/i,         // Switch user
  /passwd/i,       // Cambio de contraseña
  /adduser/i,      // Agregar usuarios
  /userdel/i,      // Eliminar usuarios
  /crontab/i,      // Tareas programadas
  /iptables/i,     // Firewall
  /reboot/i,       // Reinicio
  /shutdown/i,     // Apagado
  /halt/i,         // Detener sistema
  /init/i,         // Init system
  /systemd/i       // Systemd directo
];
```

#### Ejemplos de Comandos Bloqueados

```bash
# ❌ Inyección de comandos
"ls; rm -rf /"
"cat file && sudo su"
"ps | grep nginx"

# ❌ Escalación de privilegios  
"sudo systemctl restart nginx"
"su - root"
"passwd admin"

# ❌ Modificación del sistema
"reboot"
"shutdown -h now"
"adduser hacker"

# ❌ Redirecciones peligrosas
"cat /etc/passwd > /tmp/stolen"
"echo 'malware' >> /etc/hosts"
```

### 3. Validación de Paths

#### Paths Permitidos
```typescript
allowedPaths: [
  '/home',     // Directorios de usuarios
  '/var/log',  // Logs del sistema
  '/etc',      // Configuración (lectura)
  '/opt',      // Aplicaciones opcionales
  '/usr',      // Programas del usuario
  '/tmp'       // Archivos temporales
]
```

#### Paths Bloqueados
```typescript
systemPaths: [
  '/etc/passwd',   // Archivo de usuarios
  '/etc/shadow',   // Contraseñas
  '/etc/sudoers',  // Configuración sudo
  '/root',         // Directorio root
  '/boot',         // Archivos de arranque
  '/sys',          // Sistema virtual
  '/proc'          // Procesos virtuales
]
```

#### Validación Anti Path-Traversal
```typescript
static validatePath(filePath: string): void {
  // Detectar path traversal
  if (filePath.includes('..')) {
    throw new Error('Path traversal no permitido');
  }
  
  // Verificar caracteres peligrosos
  const dangerousChars = /[<>:"|?*;`$()]/;
  if (dangerousChars.test(filePath)) {
    throw new Error('Path contiene caracteres peligrosos');
  }
  
  // Verificar que esté en paths permitidos
  const normalizedPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
  const isAllowed = this.config.allowedPaths.some(allowedPath => 
    normalizedPath.startsWith(allowedPath)
  );
  
  if (!isAllowed) {
    throw new Error(`Path no permitido: ${filePath}`);
  }
}
```

### 4. Validación de Conexiones SSH

#### Parámetros de Conexión
```typescript
static validateConnectionParams(host: string, username: string, port: number): void {
  // Validar host
  if (!host || host.trim().length === 0) {
    throw new Error('Host es requerido');
  }
  
  // Bloquear localhost por seguridad
  const localhostPatterns = ['localhost', '127.0.0.1', '::1'];
  if (localhostPatterns.includes(host.toLowerCase())) {
    throw new Error('Conexiones localhost no permitidas por seguridad');
  }
  
  // Validar formato IP/hostname
  const ipPattern = /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/;
  const hostnamePattern = /^[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?)*$/;
  
  if (!ipPattern.test(host) && !hostnamePattern.test(host)) {
    throw new Error('Formato de host inválido');
  }
}
```

### 5. Validación de Archivos

#### Extensiones Permitidas
```typescript
allowedExtensions: [
  '.txt', '.log', '.conf', '.cfg', '.ini',    // Configuración
  '.json', '.xml', '.yaml', '.yml',           // Datos estructurados
  '.sh', '.py', '.js', '.ts', '.sql',         // Scripts
  '.md', '.csv'                               // Documentación y datos
]
```

#### Validación de Uploads
```typescript
static validateFileUpload(filename: string, size: number): void {
  // Validar extensión
  const extension = filename.toLowerCase().substring(filename.lastIndexOf('.'));
  if (!allowedExtensions.includes(extension)) {
    throw new Error(`Extensión no permitida: ${extension}`);
  }
  
  // Validar tamaño (max 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (size > maxSize) {
    throw new Error(`Archivo demasiado grande. Máximo: ${maxSize / 1024 / 1024}MB`);
  }
  
  // Validar nombre
  const dangerousNames = /[<>:"|?*;`$()]/;
  if (dangerousNames.test(filename)) {
    throw new Error('Nombre contiene caracteres peligrosos');
  }
}
```

## 🔒 Configuración de Seguridad

### Variables de Entorno de Seguridad

```bash
# Límites de conexión
MAX_CONNECTIONS=5
CONNECTION_TIMEOUT=30000
COMMAND_TIMEOUT=60000

# Rate limiting
MAX_REQUESTS_PER_MINUTE=60

# Auditoría
ENABLE_AUDIT_LOG=true
AUDIT_LOG_FILE=ssh-audit.log

# Comandos adicionales (personalización)
ADDITIONAL_COMMANDS=docker,kubectl,helm

# Paths adicionales (personalización)  
ADDITIONAL_PATHS=/opt/apps,/data
```

### Configuración Programática

```typescript
// Actualizar configuración en tiempo de ejecución
SecurityValidator.updateConfig({
  allowedCommands: [...defaultCommands, 'docker', 'kubectl'],
  allowedPaths: [...defaultPaths, '/opt/kubernetes'],
  maxConnections: 10,
  commandTimeout: 120000
});
```

## 📊 Sistema de Auditoría

### Registro de Eventos

```typescript
interface AuditLogEntry {
  timestamp: string;
  connectionId: string;
  host: string;
  username: string;
  command: string;
  success: boolean;
  error?: string;
  executionTime: number;
}
```

### Ejemplo de Log de Auditoría

```json
{
  "timestamp": "2024-01-20T10:30:45.123Z",
  "connectionId": "ssh_1642678890_abc123def",
  "host": "192.168.1.100",
  "username": "admin",
  "command": "df -h",
  "success": true,
  "executionTime": 245
}
```

### Estadísticas de Seguridad

```typescript
// Métricas automáticas
{
  "totalCommands": 1250,
  "successfulCommands": 1180,
  "failedCommands": 70,
  "uniqueHosts": 5,
  "uniqueUsers": 3,
  "topCommands": [
    {"command": "ls", "count": 340},
    {"command": "df", "count": 180},
    {"command": "ps", "count": 120}
  ],
  "blockedAttempts": 15,
  "securityViolations": 3
}
```

## 🛠️ Herramientas de Seguridad

### Comando Read-Only Detection

```typescript
static isCommandReadOnly(command: string): boolean {
  const readOnlyCommands = [
    'ls', 'pwd', 'whoami', 'df', 'free', 'ps', 'top',
    'cat', 'tail', 'head', 'grep', 'find', 'uname'
  ];
  
  const baseCommand = command.trim().split(' ')[0];
  return readOnlyCommands.includes(baseCommand);
}
```

### Sanitización de Input

```typescript
static sanitizeInput(input: string): string {
  return input
    .replace(/[<>]/g, '')        // Remover < y >
    .replace(/[;&|`$()]/g, '')   // Remover caracteres shell
    .trim();
}
```

### Rate Limiting por Conexión

```typescript
class ConnectionRateLimit {
  private requestCounts = new Map<string, number[]>();
  private readonly windowMs = 60000; // 1 minuto
  private readonly maxRequests = 60;
  
  checkRateLimit(connectionId: string): boolean {
    const now = Date.now();
    const requests = this.requestCounts.get(connectionId) || [];
    
    // Filtrar requests en la ventana actual
    const recentRequests = requests.filter(time => now - time < this.windowMs);
    
    if (recentRequests.length >= this.maxRequests) {
      throw new Error('Rate limit excedido');
    }
    
    recentRequests.push(now);
    this.requestCounts.set(connectionId, recentRequests);
    return true;
  }
}
```

## 🔐 Algoritmos SSH Seguros

### Configuración Criptográfica

```typescript
algorithms: {
  kex: [
    'ecdh-sha2-nistp256',
    'ecdh-sha2-nistp384', 
    'diffie-hellman-group14-sha256'
  ],
  cipher: [
    'aes128-ctr',
    'aes192-ctr',
    'aes256-ctr'
  ],
  serverHostKey: [
    'rsa-sha2-512',
    'rsa-sha2-256',
    'ssh-rsa'
  ],
  hmac: [
    'hmac-sha2-256',
    'hmac-sha2-512'
  ]
}
```

## 🚨 Detección de Amenazas

### Patrones de Ataque Detectados

```typescript
// Detección automática de patrones sospechosos
const threatPatterns = {
  bruteForce: /Failed password.*from.*port/,
  privilegeEscalation: /sudo|su\s|passwd/i,
  systemModification: /reboot|shutdown|halt|init/i,
  dataExfiltration: />\s*\//,
  commandInjection: /[;&|`$()]/,
  pathTraversal: /\.\./
};
```

### Respuesta a Amenazas

1. **Comando Bloqueado**: Registro + Error inmediato
2. **Patrón Sospechoso**: Registro + Alerta
3. **Rate Limit**: Bloqueo temporal
4. **Path Traversal**: Bloqueo + Auditoría

## 📋 Checklist de Seguridad

### ✅ Configuración Inicial
- [ ] Variables de entorno configuradas
- [ ] Paths permitidos revisados
- [ ] Comandos adicionales validados
- [ ] Límites de conexión establecidos
- [ ] Auditoría habilitada

### ✅ Operación Continua
- [ ] Logs de auditoría revisados regularmente
- [ ] Estadísticas de seguridad monitoreadas
- [ ] Conexiones inactivas limpiadas
- [ ] Rate limits apropiados
- [ ] Credenciales SSH rotadas

### ✅ Hardening Avanzado
- [ ] Lista de comandos personalizada
- [ ] Paths restrictivos configurados
- [ ] Timeouts optimizados
- [ ] Alertas automáticas configuradas
- [ ] Backup de logs implementado

## 🔗 Enlaces Relacionados

- [[🛠️ Herramientas Disponibles]] - Herramientas seguras
- [[📝 Logs y Auditoría]] - Sistema de trazabilidad
- [[⚙️ Configuración Avanzada]] - Personalización
- [[🛡️ Mejores Prácticas de Seguridad]] - Recomendaciones

## 🏷️ Tags

#seguridad #validacion #auditoria #ssh #proteccion #comandos #paths #rate-limiting

---

> [!shield] Seguridad por Capas
> El sistema implementa múltiples capas de validación para garantizar que solo se ejecuten comandos seguros en paths autorizados.