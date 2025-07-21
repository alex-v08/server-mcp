import { z } from 'zod';

interface AcademicPrompt {
  name: string;
  description: string;
  arguments?: Array<{
    name: string;
    description: string;
    required?: boolean;
  }>;
  handler: (args: any) => Promise<string>;
}

// Enrollment Analysis Prompt
async function generateEnrollmentAnalysis(args: { 
  estudiante_id?: number; 
  incluir_recomendaciones?: boolean;
  periodo?: string;
}) {
  const includePeriod = args.periodo || 'actual';
  const includeRecommendations = args.incluir_recomendaciones !== false;
  
  return `
# Análisis de Inscripción Académica UGR

Realiza un análisis completo de inscripción para el estudiante ${args.estudiante_id ? `ID ${args.estudiante_id}` : '[ID a especificar]'} en el período ${includePeriod}.

## Pasos del Análisis:

1. **Información del Estudiante**
   - Buscar datos básicos del estudiante
   - Verificar estado académico (Activo/Pasivo/Inactivo)
   - Revisar propuesta de estudio y título habilitante

2. **Progreso Académico Actual**
   - Consultar materias aprobadas
   - Identificar materias en curso
   - Calcular promedio académico si es posible

3. **Validación de Inscripciones**
   - Identificar comisiones disponibles para inscripción
   - Validar requisitos para cada materia de interés
   - Detectar conflictos de horarios potenciales

4. **Recomendaciones** ${includeRecommendations ? '(Incluidas)' : '(Omitidas)'}
   ${includeRecommendations ? `
   - Materias recomendadas según el plan de estudios
   - Priorización de inscripciones
   - Alertas sobre correlativas o prerrequisitos
   ` : ''}

## Casos Especiales a Considerar:

- **Materias sin cupo definido**: Tratar como cupo ilimitado (especiales/virtuales)
- **Títulos habilitantes**: Generar advertencias no bloqueantes si faltan
- **Materias ya aprobadas**: Advertir pero permitir reinscripción
- **Estados de estudiante**: Solo estudiantes activos pueden inscribirse

## Herramientas Requeridas:
\`\`\`
1. buscar_estudiante o obtener_estudiante_por_id
2. consultar_progreso_academico  
3. validar_inscripcion (para cada comisión de interés)
4. buscar_materias (para identificar opciones)
5. obtener_comisiones_por_materia (para cada materia)
\`\`\`

Por favor, proporciona un análisis detallado siguiendo esta estructura.
`;
}

// Student Search Strategy Prompt
async function generateStudentSearchStrategy(args: { 
  criterio?: string;
  incluir_casos_especiales?: boolean;
}) {
  const searchCriteria = args.criterio || 'múltiples criterios';
  const includeSpecialCases = args.incluir_casos_especiales !== false;

  return `
# Estrategia de Búsqueda de Estudiantes - Sistema UGR

Implementa una búsqueda eficiente de estudiantes usando ${searchCriteria}.

## Métodos de Búsqueda Disponibles:

### 1. Búsqueda por ID (Más eficiente)
\`\`\`
obtener_estudiante_por_id({ id: [numero] })
\`\`\`
- Uso: Cuando se conoce el ID exacto
- Retorna: Información completa + inscripciones actuales

### 2. Búsqueda por DNI (Muy común)
\`\`\`
buscar_estudiante({ dni: "[numero_dni]" })
\`\`\`
- Uso: Búsqueda más frecuente en administración
- Exacto: Para DNI específico

### 3. Búsqueda por Nombre/Apellido
\`\`\`
buscar_estudiante({ 
  nombre: "[nombre]", 
  apellido: "[apellido]" 
})
\`\`\`
- Uso: Búsquedas parciales (usa ILIKE)
- Retorna: Múltiples resultados posibles

## Estrategia de Búsqueda Gradual:

1. **Primer intento**: Criterio más específico disponible
2. **Segundo intento**: Ampliar criterios si no hay resultados
3. **Validación**: Verificar que el estudiante encontrado es el correcto

${includeSpecialCases ? `
## Casos Especiales Conocidos:

### Caso Camila (Testing)
- **DNI**: 1722387964
- **ID**: 30703
- **Propuesta**: C-LP (Licenciatura en Podología)
- **Problema**: Inscripción en materias especiales sin cupo

### Caso Estudiante Estrella (Testing)
- **DNI**: 26511485
- **IDs múltiples**: 27711 (LTO-Activo), 27710 (C-AT-Pasivo), 23862 (TUAT-Pasivo)
- **Uso**: Pruebas de estados diferentes

## Comandos de Prueba:
\`\`\`bash
# Buscar Camila
buscar_estudiante({ dni: "1722387964" })

# Buscar por ID específico  
obtener_estudiante_por_id({ id: 30703 })

# Búsqueda parcial por nombre
buscar_estudiante({ nombre: "cam", apellido: "fer" })
\`\`\`
` : ''}

## Interpretación de Resultados:

- **Estado 'A'**: Activo (puede inscribirse)
- **Estado 'P'**: Pasivo (no puede inscribirse) 
- **Estado 'I'**: Inactivo (no puede inscribirse)
- **Regular 'S'**: Estudiante regular
- **Regular 'N'**: Estudiante no regular

Ejecuta la búsqueda siguiendo esta estrategia y proporciona los resultados encontrados.
`;
}

// Enrollment Validation Prompt
async function generateEnrollmentValidation(args: {
  estudiante_id: number;
  comision_id: number;
  tipo?: string;
  validacion_completa?: boolean;
}) {
  const tipo = args.tipo || 'I';
  const validacionCompleta = args.validacion_completa !== false;

  return `
# Validación de Inscripción - Sistema Académico UGR

Realiza una validación completa de inscripción siguiendo el protocolo establecido en el sistema UGR.

## Parámetros de Validación:
- **Estudiante ID**: ${args.estudiante_id}
- **Comisión ID**: ${args.comision_id}  
- **Tipo**: ${tipo} (I=Inscripción, R=Regularización)
- **Validación Completa**: ${validacionCompleta ? 'Sí' : 'No'}

## Proceso de Validación:

### 1. Verificación del Estudiante
\`\`\`
obtener_estudiante_por_id({ id: ${args.estudiante_id} })
\`\`\`

**Validaciones:**
- ✅ Estudiante existe en el sistema
- ✅ Estado = 'A' (Activo) - **BLOQUEANTE si no cumple**
- ⚠️  Título habilitante presentado - **ADVERTENCIA si falta**
- ℹ️  Información de propuesta y regularidad

### 2. Verificación de la Comisión
\`\`\`
obtener_comisiones_por_materia({ materia_codigo: "[codigo_materia]" })
\`\`\`

**Validaciones:**
- ✅ Comisión existe y está disponible
- ✅ Estado inscripción = "Disponible para inscripción" - **BLOQUEANTE si no**
- ✅ Cupo disponible (si está definido) - **BLOQUEANTE si agotado**
- ℹ️  Materias sin cupo = Cupo ilimitado (especiales/virtuales)

### 3. Validaciones Cruzadas
${validacionCompleta ? `
**Validación Completa Incluye:**
- ✅ No existe inscripción previa - **BLOQUEANTE si existe**
- ⚠️  Materia ya aprobada - **ADVERTENCIA pero permite**
- ⚠️  Conflictos de horarios - **ADVERTENCIA**
- ✅ Verificación de correlativas - **BLOQUEANTE si faltan**
` : `
**Validación Básica:**
- ✅ No existe inscripción previa - **BLOQUEANTE si existe**
`}

### 4. Comando de Validación
\`\`\`
validar_inscripcion({
  estudiante_id: ${args.estudiante_id},
  comision_id: ${args.comision_id},
  tipo: "${tipo}",
  prioridad: 1,
  validacion_completa: ${validacionCompleta}
})
\`\`\`

## Interpretación de Resultados:

### Estados de Respuesta:
- **APROBADO**: Inscripción permitida sin restricciones
- **APROBADO_CON_ADVERTENCIAS**: Permitida con observaciones
- **RECHAZADO**: Inscripción bloqueada por errores

### Tipos de Validación:
- **ERROR**: Bloquea la inscripción (debe corregirse)
- **WARNING**: Permite inscripción con advertencia
- **INFO**: Información adicional (no afecta decisión)

## Casos Especiales UGR:

### Materias Sin Cupo Definido
- **Tipo**: Especiales, virtuales, de prueba
- **Comportamiento**: Se tratan como cupo ilimitado
- **Validación**: Solo verificar estado de inscripción

### Caso Típico: Camila (ID 30703)
- **Problema Original**: Rechazo por falta de cupo en materias especiales
- **Solución**: Sistema ahora permite inscripción con advertencias
- **Resultado Esperado**: APROBADO_CON_ADVERTENCIAS

Ejecuta la validación y proporciona un análisis detallado del resultado.
`;
}

// Academic Progress Analysis Prompt
async function generateProgressAnalysis(args: {
  estudiante_id: number;
  incluir_recomendaciones?: boolean;
  calcular_proyeccion?: boolean;
}) {
  const includeRecommendations = args.incluir_recomendaciones !== false;
  const includeProjection = args.calcular_proyeccion !== false;

  return `
# Análisis de Progreso Académico - Estudiante ID ${args.estudiante_id}

Realiza un análisis integral del progreso académico del estudiante.

## 1. Consulta de Progreso Base
\`\`\`
consultar_progreso_academico({
  estudiante_id: ${args.estudiante_id},
  incluir_detalle: true,
  calcular_promedio: true
})
\`\`\`

## 2. Análisis Requerido:

### Rendimiento Académico
- **Materias Aprobadas**: Cantidad y detalle
- **Promedio Académico**: Si calculable
- **Materias en Curso**: Estado actual
- **Créditos Obtenidos**: Estimación del progreso

### Estado de la Carrera
- **Porcentaje de Avance**: Estimado según materias aprobadas
- **Regularidad**: Situación académica actual
- **Tiempo en la Carrera**: Basado en fecha de ingreso

${includeRecommendations ? `
## 3. Recomendaciones Académicas

### Próximas Materias
- Identificar materias disponibles para cursar
- Verificar correlativas cumplidas
- Sugerir carga académica óptima

### Estrategia de Cursado
- Priorizar materias según año de estudio
- Considerar horarios y compatibilidad
- Evaluar carga de trabajo balanceada
` : ''}

${includeProjection ? `
## 4. Proyección Académica

### Estimación de Graduación
- Materias restantes para completar la carrera
- Tiempo estimado según ritmo actual
- Escenarios optimista/pesimista

### Alertas y Observaciones
- Materias con múltiples desaprobaciones
- Asignaturas críticas para el avance
- Recomendaciones de apoyo académico
` : ''}

## 5. Herramientas Complementarias

### Para Completar el Análisis:
\`\`\`
# Información básica del estudiante
obtener_estudiante_por_id({ id: ${args.estudiante_id} })

# Materias disponibles para cursar
buscar_materias({ anio: [año_correspondiente] })

# Validar inscripciones potenciales
validar_inscripcion({ 
  estudiante_id: ${args.estudiante_id}, 
  comision_id: [id_comision] 
})
\`\`\`

## Formato de Reporte:

### Resumen Ejecutivo
- Estado académico general
- Progreso en la carrera
- Principales logros y desafíos

### Detalle Cuantitativo
- Estadísticas de rendimiento
- Comparación con estándares institucionales
- Tendencias de progreso

### Plan de Acción
- Recomendaciones específicas
- Próximos pasos sugeridos
- Recursos de apoyo disponibles

Ejecuta este análisis y proporciona un reporte completo del progreso académico.
`;
}

// System Administration Prompt  
async function generateSystemAdmin(args: {
  operacion?: string;
  incluir_diagnosticos?: boolean;
}) {
  const operation = args.operacion || 'diagnóstico general';
  const includeDiagnostics = args.incluir_diagnosticos !== false;

  return `
# Administración del Sistema Académico UGR

Ejecuta tareas de administración y monitoreo del sistema académico.

## Operación Solicitada: ${operation}

### 1. Verificación de Conectividad
\`\`\`
verificar_conexion_base_datos()
\`\`\`

**Validaciones:**
- ✅ Conexión SSH tunnel activa
- ✅ Acceso a base de datos SIU
- ✅ Permisos de lectura en esquema 'negocio'
- ✅ Latencia y tiempo de respuesta

${includeDiagnostics ? `
### 2. Diagnósticos del Sistema

#### Estado de Recursos
- **Recurso**: academic://system/status
- **Propósito**: Estado general del sistema y base de datos

#### Estadísticas Académicas  
- **Recurso**: academic://stats/overview
- **Propósito**: Resumen de estudiantes, materias, inscripciones

#### Comisiones Disponibles
- **Recurso**: academic://commissions/available  
- **Propósito**: Comisiones abiertas para inscripción

#### Períodos Académicos
- **Recurso**: academic://periods/list
- **Propósito**: Años y cuatrimestres disponibles

### 3. Monitoreo de Actividad

#### Inscripciones Recientes
- **Recurso**: academic://enrollments/recent
- **Propósito**: Últimas inscripciones en el sistema

#### Esquema de Base de Datos
- **Recurso**: academic://database/schema
- **Propósito**: Estructura de tablas y columnas

### 4. Casos de Prueba

#### Casos de Validación Conocidos
- **Recurso**: academic://validation/cases
- **Propósito**: Documentación de casos Camila, Estudiante Estrella, etc.
` : ''}

## Comandos de Administración:

### Verificación Básica
\`\`\`bash
# Test de conectividad
verificar_conexion_base_datos()

# Estadísticas rápidas
Recurso: academic://stats/overview
\`\`\`

### Diagnóstico Completo
\`\`\`bash
# Estado del sistema
Recurso: academic://system/status

# Comisiones disponibles
Recurso: academic://commissions/available

# Actividad reciente
Recurso: academic://enrollments/recent
\`\`\`

### Pruebas Funcionales
\`\`\`bash
# Caso Camila (ID 30703)
buscar_estudiante({ dni: "1722387964" })
validar_inscripcion({ 
  estudiante_id: 30703, 
  comision_id: 19438, 
  tipo: "I" 
})

# Caso Estudiante Estrella (ID 27711)  
obtener_estudiante_por_id({ id: 27711 })
\`\`\`

## Información del Túnel SSH:

### Configuración Actual:
- **Host**: 186.189.224.80:30009
- **Usuario**: federico
- **Túnel Local**: 15432 → 192.168.4.114:5432
- **Base de Datos**: siudb (esquema: negocio)

### Comando Manual:
\`\`\`bash
sshpass -p 'F3d3_L1nux.1k' ssh -L 15432:192.168.4.114:5432 federico@186.189.224.80 -p 30009
\`\`\`

## Tareas de Mantenimiento:

1. **Verificar integridad de datos**
2. **Monitorear rendimiento de consultas** 
3. **Validar casos críticos conocidos**
4. **Generar reportes de estado**
5. **Documentar anomalías o errores**

Ejecuta las operaciones de administración y proporciona un reporte del estado del sistema.
`;
}

// Export all prompts
export const academicPrompts: AcademicPrompt[] = [
  {
    name: 'analizar_inscripcion',
    description: 'Genera un análisis completo de inscripción para un estudiante específico',
    arguments: [
      {
        name: 'estudiante_id',
        description: 'ID del estudiante a analizar',
        required: false
      },
      {
        name: 'incluir_recomendaciones',
        description: 'Incluir recomendaciones de materias',
        required: false
      },
      {
        name: 'periodo',
        description: 'Período académico a analizar',
        required: false
      }
    ],
    handler: generateEnrollmentAnalysis
  },
  {
    name: 'estrategia_busqueda_estudiante',
    description: 'Proporciona una guía para búsqueda eficiente de estudiantes',
    arguments: [
      {
        name: 'criterio',
        description: 'Criterio principal de búsqueda',
        required: false
      },
      {
        name: 'incluir_casos_especiales',
        description: 'Incluir documentación de casos conocidos',
        required: false
      }
    ],
    handler: generateStudentSearchStrategy
  },
  {
    name: 'validacion_inscripcion_detallada',
    description: 'Guía paso a paso para validar una inscripción específica',
    arguments: [
      {
        name: 'estudiante_id',
        description: 'ID del estudiante',
        required: true
      },
      {
        name: 'comision_id',
        description: 'ID de la comisión',
        required: true
      },
      {
        name: 'tipo',
        description: 'Tipo de inscripción (I/R)',
        required: false
      },
      {
        name: 'validacion_completa',
        description: 'Realizar validación completa',
        required: false
      }
    ],
    handler: generateEnrollmentValidation
  },
  {
    name: 'analisis_progreso_academico',
    description: 'Análisis integral del progreso académico de un estudiante',
    arguments: [
      {
        name: 'estudiante_id',
        description: 'ID del estudiante',
        required: true
      },
      {
        name: 'incluir_recomendaciones',
        description: 'Incluir recomendaciones académicas',
        required: false
      },
      {
        name: 'calcular_proyeccion',
        description: 'Calcular proyección de graduación',
        required: false
      }
    ],
    handler: generateProgressAnalysis
  },
  {
    name: 'administracion_sistema',
    description: 'Guía para administración y monitoreo del sistema académico',
    arguments: [
      {
        name: 'operacion',
        description: 'Operación específica a realizar',
        required: false
      },
      {
        name: 'incluir_diagnosticos',
        description: 'Incluir diagnósticos completos',
        required: false
      }
    ],
    handler: generateSystemAdmin
  }
];