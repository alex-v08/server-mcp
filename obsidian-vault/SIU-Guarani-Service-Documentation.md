# Documentación del Servicio SIU Guaraní

## Información del Servidor
- **IP**: 5.189.176.149
- **Proveedor**: Contabo
- **Sistema**: Linux con servicios systemd

## Arquitectura del Sistema

### Componentes Principales

1. **Backend**: `/opt/ugr-backend/`
   - Usuario: `ugr`
   - Contiene archivos de configuración (.env, .pgpass)
   - Script de inicio: `start-ugr-backend.sh`

2. **Frontend**: `/opt/ugr-frontend/`
   - Servicio: `ugr-frontend.service`

3. **Autenticación**: `/opt/keycloak/`
   - Puerto: 8080
   - Ejecutándose en modo desarrollo
   - Configurado para el host: 5.189.176.149

4. **Base de Datos**: PostgreSQL 17
   - Puerto local: 5432
   - Directorio de datos: `/var/lib/pgsql/17/data/`

## Servicios Systemd

### 1. siu-tunnel.service
```systemd
[Unit]
Description=SIU Guarani SSH Tunnel
After=network.target
Wants=network-online.target
StartLimitBurst=3
StartLimitIntervalSec=60

[Service]
Type=simple
User=ugr
Group=ugr
ExecStart=/usr/bin/sshpass -p 'F3d3_L1nux.1k' /usr/bin/ssh -N -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -o ServerAliveCountMax=3 -L 15432:192.168.4.114:5432 -L 3010:127.0.0.1:8000 -p 30009 federico@186.189.224.80
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal

[Install]
WantedBy=multi-user.target
```

#### Detalles del Túnel SSH:
- **Puerto local 15432** → 192.168.4.114:5432 (Base de datos remota)
- **Puerto local 3010** → 127.0.0.1:8000 (Servicio local)
- **Conexión SSH**: federico@186.189.224.80:30009
- **Usuario de ejecución**: ugr
- **Reinicio automático**: Sí, con 10 segundos de espera

### 2. Otros Servicios Activos
- `keycloak.service` - Servidor de autenticación Keycloak
- `siu-tunnel-ugr.service` - Túnel SSH adicional para UGR
- `ugr-frontend.service` - Servicio del frontend

## Script de Gestión: siu-tunnel-manager.sh

Ubicación: `/opt/siu-tunnel-manager.sh`

### Variables de Configuración:
```bash
SIU_TUNNEL_PASSWORD="F3d3_L1nux.1k"
SIU_TUNNEL_HOST="186.189.224.80"
SIU_TUNNEL_PORT="30009"
SIU_TUNNEL_USER="federico"
LOCAL_PORT="15432"
REMOTE_HOST="192.168.4.114"
REMOTE_PORT="5432"
```

### Archivos de Control:
- Log: `/var/log/siu-tunnel.log`
- PID: `/var/run/siu-tunnel.pid`
- Estado: `/var/run/siu-tunnel.status`

## Puertos en Uso

| Puerto | Servicio | Descripción |
|--------|----------|-------------|
| 5432 | PostgreSQL | Base de datos local |
| 8080 | Keycloak | Servidor de autenticación |
| 8986 | Apache httpd | Servidor web |
| 15432 | SSH Tunnel | Túnel hacia BD remota |
| 3010 | SSH Tunnel | Túnel hacia servicio local |

## Notas de Seguridad
- El servidor muestra 3209 intentos de login fallidos
- Los túneles SSH usan `StrictHostKeyChecking=no`
- Credenciales hardcodeadas en los scripts de servicio

## Comandos Útiles

```bash
# Ver estado de los servicios
systemctl status siu-tunnel.service
systemctl status keycloak.service
systemctl status ugr-frontend.service

# Ver logs del túnel
journalctl -u siu-tunnel.service -f

# Reiniciar servicios
systemctl restart siu-tunnel.service

# Verificar conexiones
ss -tlnp | grep -E '5432|8080|15432|3010'
```