# Academic MCP Server - Universidad del Gran Rosario (UGR)

Sistema MCP para gestión académica universitaria basado en el sistema SIU Guaraní, diseñado específicamente para la Universidad del Gran Rosario.

## 🎯 Características Principales

- **Gestión de Estudiantes**: Búsqueda y consulta de información académica
- **Validación de Inscripciones**: Sistema inteligente que maneja casos especiales (como Camila)
- **Progreso Académico**: Seguimiento de materias aprobadas y progreso de carrera
- **Conectividad SSH**: Acceso seguro a bases de datos remotas mediante túneles SSH
- **Validaciones UGR**: Implementa lógica específica del sistema académico UGR

## 🚀 Instalación

```bash
# Clonar el repositorio
git clone <repository-url>
cd academic-mcp-server

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales

# Compilar TypeScript
npm run build

# Iniciar el servidor
npm start
```

## 🔧 Configuración

### Variables de Entorno

```bash
# Configuración de Base de Datos (a través de túnel SSH)
POSTGRES_DB_HOST=localhost
POSTGRES_DB_PORT=15432
POSTGRES_DB_NAME=authdb
POSTGRES_DB_USER=postgres
POSTGRES_DB_PASSWORD=postgres

# Base de Datos SIU
POSTGRES_DB_SIU_HOST=localhost
POSTGRES_DB_SIU_PORT=15432
POSTGRES_DB_SIU_NAME=siudb
POSTGRES_DB_SIU_USER=postgres
POSTGRES_DB_SIU_PASSWORD=postgres
POSTGRES_DB_SIU_SCHEMA=negocio

# Configuración del Túnel SSH
SSH_TUNNEL_HOST=186.189.224.80
SSH_TUNNEL_PORT=30009
SSH_TUNNEL_USER=federico
SSH_TUNNEL_PASSWORD=F3d3_L1nux.1k
SSH_LOCAL_PORT_DB=15432
SSH_REMOTE_DB_HOST=192.168.4.114
SSH_REMOTE_DB_PORT=5432
```

### Comando SSH Manual

```bash
sshpass -p 'F3d3_L1nux.1k' ssh -L 15432:192.168.4.114:5432 federico@186.189.224.80 -p 30009
```

## 🛠️ Herramientas Disponibles

### Gestión de Estudiantes
- `buscar_estudiante`: Busca estudiantes por DNI, nombre o apellido
- `obtener_estudiante_por_id`: Información detallada de un estudiante específico

### Materias y Comisiones
- `buscar_materias`: Busca materias por código, nombre o período
- `obtener_comisiones_por_materia`: Lista comisiones disponibles para una materia

### Validación de Inscripciones
- `validar_inscripcion`: Valida si un estudiante puede inscribirse (caso Camila resuelto)

### Progreso Académico
- `consultar_progreso_academico`: Seguimiento de materias aprobadas y promedio

### Administración
- `verificar_conexion_base_datos`: Verifica conectividad del sistema

## 📊 Recursos Informativos

- `academic://system/status`: Estado del sistema y conectividad
- `academic://stats/overview`: Estadísticas académicas generales
- `academic://commissions/available`: Comisiones disponibles para inscripción
- `academic://validation/cases`: Casos de validación conocidos (Camila, etc.)

## 🤖 Prompts Inteligentes

- `analizar_inscripcion`: Análisis completo de inscripción para un estudiante
- `estrategia_busqueda_estudiante`: Guía para búsqueda eficiente
- `validacion_inscripcion_detallada`: Validación paso a paso
- `analisis_progreso_academico`: Análisis integral de progreso
- `administracion_sistema`: Guía de administración del sistema

## 🎯 Casos de Uso Especiales

### Caso Camila (Resuelto)
**Problema Original**: Rechazo de inscripción por falta de cupo en materias especiales.

**Solución Implementada**: 
- Materias sin cupo definido se tratan como cupo ilimitado
- Sistema de advertencias no bloqueantes
- Validación inteligente de estados de estudiante

```bash
# Probar caso Camila
buscar_estudiante({ dni: "1722387964" })
validar_inscripcion({ 
  estudiante_id: 30703, 
  comision_id: 19438, 
  tipo: "I", 
  prioridad: 1 
})
```

### Casos de Estudiante Estrella
**DNI**: 26511485 - Múltiples IDs con diferentes estados:
- ID 27711 (LTO): Activo ✅
- ID 27710 (C-AT): Pasivo ❌  
- ID 23862 (TUAT): Pasivo ❌

## 🔍 Validaciones Implementadas

### Errores Bloqueantes (ERROR)
- Estudiante no encontrado
- Estudiante inactivo/pasivo
- Comisión no disponible
- Sin cupo disponible (solo para materias con cupo definido)
- Inscripción duplicada

### Advertencias No Bloqueantes (WARNING)
- Título habilitante faltante
- Inscripción en materia ya aprobada
- Conflictos de horarios potenciales

### Información Adicional (INFO)
- Estado académico del estudiante
- Materias con cupo ilimitado
- Detalles de la comisión

## 🏗️ Arquitectura

```
academic-mcp-server/
├── src/
│   ├── tools/           # Herramientas MCP
│   ├── resources/       # Recursos informativos
│   ├── prompts/         # Prompts inteligentes
│   ├── types/           # Definiciones TypeScript
│   ├── utils/           # Utilidades (DB, SSH, logs)
│   └── index.ts         # Servidor principal
├── dist/                # Código compilado
└── academic-audit.log   # Log de auditoría
```

## 🔒 Seguridad

- **Túnel SSH**: Conexión segura a bases de datos remotas
- **Logs de Auditoría**: Registro completo de operaciones académicas
- **Validación de Entrada**: Schemas Zod para todos los parámetros
- **Manejo de Errores**: Gestión robusta de errores y timeouts

## 📝 Desarrollo

```bash
# Modo desarrollo (watch)
npm run dev

# Linting
npm run lint

# Tests
npm test

# Limpiar build
npm run clean
```

## 🚨 Resolución de Problemas

### Problemas de Conectividad
1. Verificar que el túnel SSH esté activo
2. Comprobar credenciales de base de datos
3. Validar permisos en esquema 'negocio'

### Validaciones Fallidas
1. Revisar casos conocidos en recursos
2. Verificar datos de estudiante y comisión
3. Consultar logs de auditoría

## 📞 Soporte

Para soporte técnico o reportar problemas:
- Revisar logs en `academic-audit.log`
- Usar herramienta `verificar_conexion_base_datos`
- Consultar recurso `academic://validation/cases`

## 🎉 Casos de Éxito

✅ **Caso Camila Resuelto**: Inscripción exitosa en materias especiales sin cupo  
✅ **Validación Inteligente**: Sistema diferencia entre errores y advertencias  
✅ **Conectividad Robusta**: Túnel SSH automático con reconexión  
✅ **Auditoría Completa**: Trazabilidad de todas las operaciones académicas

---

**Desarrollado por**: atuhome  
**Versión**: 1.0.0  
**Basado en**: Sistema SIU Guaraní - Universidad del Gran Rosario