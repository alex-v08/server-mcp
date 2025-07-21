import { querySIU } from '../utils/database.js';
import { getOrCreateTunnel } from '../utils/ssh-tunnel.js';
import { logger } from '../utils/logger.js';

interface AcademicResource {
  uri: string;
  name: string;
  description: string;
  mimeType: string;
  handler: () => Promise<any>;
}

// System Status Resource
async function getSystemStatus() {
  try {
    await getOrCreateTunnel();
    
    const healthResult = await querySIU(`
      SELECT 
        current_database() as database_name,
        current_user as current_user,
        version() as postgres_version,
        now() as server_time
    `);

    const tablesResult = await querySIU(`
      SELECT 
        schemaname,
        tablename,
        tableowner
      FROM pg_tables 
      WHERE schemaname = 'negocio'
      ORDER BY tablename
    `);

    return {
      status: 'connected',
      connection_info: healthResult.rows[0],
      available_tables: tablesResult.rows,
      total_tables: tablesResult.rowCount,
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting system status:', error);
    return {
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    };
  }
}

// Academic Statistics Resource
async function getAcademicStats() {
  try {
    await getOrCreateTunnel();

    const studentsStats = await querySIU(`
      SELECT 
        COUNT(*) as total_estudiantes,
        COUNT(CASE WHEN estado = 'A' THEN 1 END) as estudiantes_activos,
        COUNT(CASE WHEN estado = 'P' THEN 1 END) as estudiantes_pasivos,
        COUNT(CASE WHEN estado = 'I' THEN 1 END) as estudiantes_inactivos,
        COUNT(CASE WHEN regular = 'S' THEN 1 END) as estudiantes_regulares
      FROM negocio.alumnos_academicos
    `);

    const subjectsStats = await querySIU(`
      SELECT 
        COUNT(DISTINCT materia) as total_materias,
        COUNT(*) as total_comisiones,
        AVG(cupo_total) as promedio_cupo_total,
        COUNT(CASE WHEN estado_inscripcion = 'Disponible para inscripción' THEN 1 END) as comisiones_disponibles
      FROM negocio.materias_comisiones
    `);

    const enrollmentStats = await querySIU(`
      SELECT 
        COUNT(*) as total_inscripciones,
        COUNT(CASE WHEN tipo = 'I' THEN 1 END) as inscripciones_cursada,
        COUNT(CASE WHEN tipo = 'R' THEN 1 END) as regularizaciones
      FROM negocio.inscripciones_cursadas
    `);

    return {
      estudiantes: studentsStats.rows[0],
      materias: subjectsStats.rows[0],
      inscripciones: enrollmentStats.rows[0],
      generated_at: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting academic stats:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      generated_at: new Date().toISOString()
    };
  }
}

// Available Commissions Resource
async function getAvailableCommissions() {
  try {
    await getOrCreateTunnel();

    const result = await querySIU(`
      SELECT 
        mc.comision,
        mc.materia,
        mc.nombre_materia,
        mc.docente,
        mc.anio,
        mc.cuatrimestre,
        mc.cupo_total,
        mc.cupo_disponible,
        mc.inscriptos,
        mc.estado_inscripcion
      FROM negocio.materias_comisiones mc
      WHERE mc.estado_inscripcion = 'Disponible para inscripción'
        AND (mc.cupo_total IS NULL OR mc.cupo_disponible > 0)
      ORDER BY mc.anio, mc.cuatrimestre, mc.materia, mc.comision
      LIMIT 100
    `);

    return {
      total_available: result.rowCount,
      comisiones: result.rows,
      last_updated: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting available commissions:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      last_updated: new Date().toISOString()
    };
  }
}

// Academic Periods Resource
async function getAcademicPeriods() {
  try {
    await getOrCreateTunnel();

    const result = await querySIU(`
      SELECT DISTINCT
        anio,
        cuatrimestre,
        COUNT(*) as total_materias,
        COUNT(DISTINCT materia) as materias_unicas
      FROM negocio.materias_comisiones
      GROUP BY anio, cuatrimestre
      ORDER BY anio DESC, cuatrimestre DESC
      LIMIT 20
    `);

    return {
      periodos: result.rows,
      total_periodos: result.rowCount,
      current_year: new Date().getFullYear(),
      generated_at: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting academic periods:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      generated_at: new Date().toISOString()
    };
  }
}

// Recent Enrollments Resource
async function getRecentEnrollments() {
  try {
    await getOrCreateTunnel();

    const result = await querySIU(`
      SELECT 
        ic.alumno,
        aa.nombre,
        aa.apellido,
        ic.comision,
        mc.materia,
        mc.nombre_materia,
        ic.tipo,
        ic.prioridad,
        ic.fecha_inscripcion
      FROM negocio.inscripciones_cursadas ic
      JOIN negocio.alumnos_academicos aa ON ic.alumno = aa.alumno
      JOIN negocio.materias_comisiones mc ON ic.comision = mc.comision
      WHERE ic.fecha_inscripcion IS NOT NULL
      ORDER BY ic.fecha_inscripcion DESC
      LIMIT 50
    `);

    return {
      inscripciones_recientes: result.rows,
      total_found: result.rowCount,
      generated_at: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting recent enrollments:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      generated_at: new Date().toISOString()
    };
  }
}

// Database Schema Information
async function getDatabaseSchema() {
  try {
    await getOrCreateTunnel();

    const tablesResult = await querySIU(`
      SELECT 
        table_name,
        column_name,
        data_type,
        is_nullable,
        column_default
      FROM information_schema.columns
      WHERE table_schema = 'negocio'
        AND table_name IN ('alumnos_academicos', 'materias_comisiones', 'inscripciones_cursadas', 'historial_academico')
      ORDER BY table_name, ordinal_position
    `);

    // Group columns by table
    const schema: { [tableName: string]: any[] } = {};
    tablesResult.rows.forEach(row => {
      if (!schema[row.table_name]) {
        schema[row.table_name] = [];
      }
      schema[row.table_name].push({
        column: row.column_name,
        type: row.data_type,
        nullable: row.is_nullable === 'YES',
        default: row.column_default
      });
    });

    return {
      schema,
      tables_documented: Object.keys(schema).length,
      total_columns: tablesResult.rowCount,
      generated_at: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Error getting database schema:', error);
    return {
      error: error instanceof Error ? error.message : 'Unknown error',
      generated_at: new Date().toISOString()
    };
  }
}

// Known Issues and Validation Cases
async function getKnownValidationCases() {
  return {
    casos_conocidos: {
      camila: {
        dni: "1722387964",
        estudiante_id: 30703,
        propuesta: "C-LP",
        problema_original: "Rechazo por falta de cupo en materias especiales",
        solucion_implementada: "Tratamiento de materias sin cupo como ilimitadas",
        validaciones_esperadas: [
          "Título habilitante faltante (WARNING)",
          "Inscripción en materias aprobadas (WARNING)",
          "Estado activo (INFO)"
        ]
      },
      estudiante_estrella: {
        dni: "26511485",
        casos: [
          {
            estudiante_id: 27711,
            propuesta: "LTO",
            estado: "ACTIVO",
            resultado: "Puede inscribirse"
          },
          {
            estudiante_id: 27710,
            propuesta: "C-AT",
            estado: "PASIVO",
            resultado: "Error bloqueante"
          },
          {
            estudiante_id: 23862,
            propuesta: "TUAT",
            estado: "PASIVO",
            resultado: "Error bloqueante"
          }
        ]
      }
    },
    validaciones_implementadas: [
      "Estado del estudiante (Activo/Pasivo/Inactivo)",
      "Disponibilidad de cupo en comisiones",
      "Materias sin cupo (especiales/virtuales)",
      "Inscripciones duplicadas",
      "Materias ya aprobadas",
      "Título habilitante presentado"
    ],
    tipos_severidad: {
      "ERROR": "Bloquea la inscripción",
      "WARNING": "Permite inscripción con advertencia",
      "INFO": "Información adicional"
    },
    comandos_prueba: {
      validar_camila: {
        comando: "validar_inscripcion",
        parametros: {
          estudiante_id: 30703,
          comision_id: 19438,
          tipo: "I",
          prioridad: 1
        }
      },
      buscar_camila: {
        comando: "buscar_estudiante",
        parametros: {
          dni: "1722387964"
        }
      }
    },
    generated_at: new Date().toISOString()
  };
}

// Export all resources
export const academicResources: AcademicResource[] = [
  {
    uri: 'academic://system/status',
    name: 'System Status',
    description: 'Current status of the academic system and database connection',
    mimeType: 'application/json',
    handler: getSystemStatus
  },
  {
    uri: 'academic://stats/overview',
    name: 'Academic Statistics',
    description: 'Overview statistics of students, subjects, and enrollments',
    mimeType: 'application/json',
    handler: getAcademicStats
  },
  {
    uri: 'academic://commissions/available',
    name: 'Available Commissions',
    description: 'Currently available commissions for enrollment',
    mimeType: 'application/json',
    handler: getAvailableCommissions
  },
  {
    uri: 'academic://periods/list',
    name: 'Academic Periods',
    description: 'Available academic years and semesters',
    mimeType: 'application/json',
    handler: getAcademicPeriods
  },
  {
    uri: 'academic://enrollments/recent',
    name: 'Recent Enrollments',
    description: 'Latest student enrollments in the system',
    mimeType: 'application/json',
    handler: getRecentEnrollments
  },
  {
    uri: 'academic://database/schema',
    name: 'Database Schema',
    description: 'Academic database schema information',
    mimeType: 'application/json',
    handler: getDatabaseSchema
  },
  {
    uri: 'academic://validation/cases',
    name: 'Known Validation Cases',
    description: 'Documentation of known validation cases (Camila, etc.) and test commands',
    mimeType: 'application/json',
    handler: getKnownValidationCases
  }
];