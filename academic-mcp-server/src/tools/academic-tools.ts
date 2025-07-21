import { z } from 'zod';
import { 
  BuscarEstudianteInputSchema,
  ValidarInscripcionInputSchema,
  BuscarMateriaInputSchema,
  ConsultarProgresoInputSchema,
  EstudianteSchema,
  MateriaSchema,
  ComisionSchema,
  ResultadoValidacionSchema,
  ProgresoAcademicoSchema
} from '../types/academic.js';
import { 
  AcademicQueries,
  AlumnoAcademico,
  MateriaComision,
  HistorialAcademico
} from '../types/database.js';
import { querySIU } from '../utils/database.js';
import { logger, logAcademicOperation } from '../utils/logger.js';
import { getOrCreateTunnel } from '../utils/ssh-tunnel.js';

// Tool interface
interface AcademicTool {
  name: string;
  description: string;
  inputSchema: z.ZodSchema;
  handler: (args: any) => Promise<any>;
}

// Student Management Tools
async function buscarEstudiante(args: z.infer<typeof BuscarEstudianteInputSchema>) {
  await getOrCreateTunnel(); // Ensure SSH tunnel is active
  
  logAcademicOperation('buscar_estudiante', args);
  
  let query: string;
  let params: any[];

  if (args.id) {
    query = AcademicQueries.FIND_STUDENT_BY_ID;
    params = [args.id];
  } else if (args.dni) {
    query = AcademicQueries.FIND_STUDENT_BY_DNI;
    params = [args.dni];
  } else {
    query = AcademicQueries.SEARCH_STUDENTS;
    params = [args.dni || null, args.nombre || null, args.apellido || null];
  }

  try {
    const result = await querySIU<AlumnoAcademico>(query, params);
    
    const estudiantes = result.rows.map((row: AlumnoAcademico) => ({
      id: row.alumno,
      dni: row.dni,
      nombre: row.nombre,
      apellido: row.apellido,
      email: row.email,
      estado: row.estado,
      regular: row.regular,
      propuesta_codigo: row.propuesta_codigo,
      propuesta_nombre: row.propuesta_nombre,
      titulo_habilitante: row.titulo_habilitante,
      fecha_ingreso: row.fecha_ingreso
    }));

    logger.info(`Found ${estudiantes.length} students`);
    
    return {
      success: true,
      count: estudiantes.length,
      estudiantes
    };

  } catch (error) {
    logger.error('Error searching students:', error);
    throw new Error(`Error buscando estudiantes: ${error}`);
  }
}

async function obtenerEstudiantePorId(args: { id: number }) {
  await getOrCreateTunnel();
  
  logAcademicOperation('obtener_estudiante_por_id', args);

  try {
    const result = await querySIU<AlumnoAcademico>(
      AcademicQueries.FIND_STUDENT_BY_ID,
      [args.id]
    );

    if (result.rows.length === 0) {
      return {
        success: false,
        error: `Estudiante con ID ${args.id} no encontrado`
      };
    }

    const row = result.rows[0];
    const estudiante = {
      id: row.alumno,
      dni: row.dni,
      nombre: row.nombre,
      apellido: row.apellido,
      email: row.email,
      estado: row.estado,
      regular: row.regular,
      propuesta_codigo: row.propuesta_codigo,
      propuesta_nombre: row.propuesta_nombre,
      titulo_habilitante: row.titulo_habilitante,
      fecha_ingreso: row.fecha_ingreso
    };

    // Get current enrollments
    const enrollmentsResult = await querySIU(
      AcademicQueries.GET_STUDENT_ENROLLMENTS,
      [args.id]
    );

    return {
      success: true,
      estudiante,
      inscripciones_actuales: enrollmentsResult.rows,
      total_inscripciones: enrollmentsResult.rowCount
    };

  } catch (error) {
    logger.error('Error getting student by ID:', error);
    throw new Error(`Error obteniendo estudiante: ${error}`);
  }
}

// Subject and Commission Management Tools
async function buscarMaterias(args: z.infer<typeof BuscarMateriaInputSchema>) {
  await getOrCreateTunnel();
  
  logAcademicOperation('buscar_materias', args);

  try {
    const result = await querySIU<MateriaComision>(
      AcademicQueries.FIND_SUBJECTS_BY_CRITERIA,
      [args.codigo || null, args.nombre || null, args.anio || null, args.cuatrimestre || null]
    );

    const materias = result.rows.map((row: any) => ({
      codigo: row.materia,
      nombre: row.nombre_materia,
      anio: row.anio,
      cuatrimestre: row.cuatrimestre
    }));

    return {
      success: true,
      count: materias.length,
      materias
    };

  } catch (error) {
    logger.error('Error searching subjects:', error);
    throw new Error(`Error buscando materias: ${error}`);
  }
}

async function obtenerComisionesPorMateria(args: { materia_codigo: string }) {
  await getOrCreateTunnel();
  
  logAcademicOperation('obtener_comisiones_por_materia', args);

  try {
    const query = `
      SELECT mc.comision, mc.materia, mc.nombre_materia, mc.docente,
             mc.anio, mc.cuatrimestre, mc.estado_inscripcion,
             mc.cupo_total, mc.cupo_disponible, mc.inscriptos
      FROM negocio.materias_comisiones mc
      WHERE mc.materia = $1
      ORDER BY mc.comision
    `;

    const result = await querySIU<MateriaComision>(query, [args.materia_codigo]);

    const comisiones = result.rows.map((row: MateriaComision) => ({
      id: row.comision,
      codigo: row.comision.toString(),
      materia_codigo: row.materia,
      docente: row.docente,
      cupo_total: row.cupo_total,
      cupo_disponible: row.cupo_disponible,
      inscriptos: row.inscriptos,
      estado_inscripcion: row.estado_inscripcion,
      horarios: [] // Would need separate query for schedules
    }));

    return {
      success: true,
      materia: args.materia_codigo,
      count: comisiones.length,
      comisiones
    };

  } catch (error) {
    logger.error('Error getting commissions:', error);
    throw new Error(`Error obteniendo comisiones: ${error}`);
  }
}

// Enrollment Validation Tools
async function validarInscripcion(args: z.infer<typeof ValidarInscripcionInputSchema>) {
  await getOrCreateTunnel();
  
  logAcademicOperation('validar_inscripcion', args);

  try {
    const validacion: any = {
      puede_inscribirse: true,
      estado: 'APROBADO',
      errores: [] as any[],
      advertencias: [] as any[],
      informaciones: [] as any[],
      resumen: '',
      fecha_validacion: new Date().toISOString()
    };

    // 1. Check if student exists and is active
    const studentResult = await querySIU<AlumnoAcademico>(
      AcademicQueries.FIND_STUDENT_BY_ID,
      [args.estudiante_id]
    );

    if (studentResult.rows.length === 0) {
      validacion.errores.push({
        codigo: 'ESTUDIANTE_NO_ENCONTRADO',
        mensaje: `Estudiante con ID ${args.estudiante_id} no encontrado`,
        severidad: 'ERROR'
      });
      validacion.puede_inscribirse = false;
      validacion.estado = 'RECHAZADO';
    } else {
      const estudiante = studentResult.rows[0];
      
      // Check if student is active
      if (estudiante.estado !== 'A') {
        validacion.errores.push({
          codigo: 'ESTUDIANTE_INACTIVO',
          mensaje: `Estudiante ${estudiante.estado === 'P' ? 'pasivo' : 'inactivo'}`,
          severidad: 'ERROR',
          contexto: {
            estado: estudiante.estado,
            nombre: `${estudiante.nombre} ${estudiante.apellido}`
          }
        });
        validacion.puede_inscribirse = false;
        validacion.estado = 'RECHAZADO';
      } else {
        validacion.informaciones.push({
          codigo: 'ESTADO_ACADEMICO',
          mensaje: `Estado: ${estudiante.estado} (Activo) - Regular: ${estudiante.regular}`,
          severidad: 'INFO'
        });
      }

      // Check for missing credentials
      if (!estudiante.titulo_habilitante) {
        validacion.advertencias.push({
          codigo: 'TITULO_HABILITANTE_FALTANTE',
          mensaje: `Título habilitante ${estudiante.propuesta_codigo} no presentado`,
          severidad: 'WARNING',
          contexto: {
            codigo_propuesta: estudiante.propuesta_codigo,
            nombre_propuesta: estudiante.propuesta_nombre
          }
        });
      }
    }

    // 2. Check commission exists and has space
    const commissionResult = await querySIU<MateriaComision>(
      AcademicQueries.FIND_COMMISSION_BY_ID,
      [args.comision_id]
    );

    if (commissionResult.rows.length === 0) {
      validacion.errores.push({
        codigo: 'COMISION_NO_ENCONTRADA',
        mensaje: `Comisión con ID ${args.comision_id} no encontrada`,
        severidad: 'ERROR'
      });
      validacion.puede_inscribirse = false;
      validacion.estado = 'RECHAZADO';
    } else {
      const comision = commissionResult.rows[0];
      
      // Check enrollment status
      if (comision.estado_inscripcion !== 'Disponible para inscripción') {
        validacion.errores.push({
          codigo: 'COMISION_NO_DISPONIBLE',
          mensaje: `Comisión no disponible para inscripción: ${comision.estado_inscripcion}`,
          severidad: 'ERROR',
          contexto: {
            comision_id: args.comision_id,
            materia: comision.materia,
            estado: comision.estado_inscripcion
          }
        });
        validacion.puede_inscribirse = false;
        validacion.estado = 'RECHAZADO';
      }

      // Check quota (following UGR logic)
      if (comision.cupo_total && comision.cupo_total > 0) {
        // Commission has defined quota
        const cupoDisponible = comision.cupo_disponible || 0;
        if (cupoDisponible <= 0) {
          validacion.errores.push({
            codigo: 'SIN_CUPO_DISPONIBLE',
            mensaje: `Sin cupo disponible en la comisión`,
            severidad: 'ERROR',
            contexto: {
              cupo_total: comision.cupo_total,
              cupo_disponible: cupoDisponible,
              inscriptos: comision.inscriptos
            }
          });
          validacion.puede_inscribirse = false;
          validacion.estado = 'RECHAZADO';
        }
      } else {
        // Commission without quota limit (special/virtual/test subjects)
        validacion.informaciones.push({
          codigo: 'CUPO_ILIMITADO',
          mensaje: 'Materia sin límite de cupo (especial/virtual/prueba)',
          severidad: 'INFO'
        });
      }
    }

    // 3. Check for existing enrollment
    const existingEnrollment = await querySIU(
      AcademicQueries.CHECK_ENROLLMENT_EXISTS,
      [args.estudiante_id, args.comision_id]
    );

    if (existingEnrollment.rows.length > 0) {
      validacion.errores.push({
        codigo: 'INSCRIPCION_EXISTENTE',
        mensaje: 'Ya existe una inscripción para esta comisión',
        severidad: 'ERROR'
      });
      validacion.puede_inscribirse = false;
      validacion.estado = 'RECHAZADO';
    }

    // 4. Check for approved subjects (Camila case)
    if (args.validacion_completa) {
      const approvedSubjects = await querySIU<HistorialAcademico>(
        AcademicQueries.GET_APPROVED_SUBJECTS,
        [args.estudiante_id]
      );

      if (commissionResult.rows.length > 0) {
        const comision = commissionResult.rows[0];
        const isApproved = approvedSubjects.rows.some(
          (approved: HistorialAcademico) => approved.materia === comision.materia
        );

        if (isApproved) {
          validacion.advertencias.push({
            codigo: 'INSCRIPCION_MATERIA_APROBADA',
            mensaje: `Inscripto en materia ya aprobada: Comisión ${args.comision_id} (${comision.materia})`,
            severidad: 'WARNING'
          });
        }
      }
    }

    // Set final status
    if (validacion.puede_inscribirse && validacion.advertencias.length > 0) {
      validacion.estado = 'APROBADO_CON_ADVERTENCIAS';
      validacion.resumen = 'Inscripción aprobada con advertencias';
    } else if (validacion.puede_inscribirse) {
      validacion.resumen = 'Inscripción aprobada';
    } else {
      validacion.resumen = 'Inscripción rechazada';
    }

    return validacion;

  } catch (error) {
    logger.error('Error validating enrollment:', error);
    throw new Error(`Error validando inscripción: ${error}`);
  }
}

// Academic Progress Tools
async function consultarProgresoAcademico(args: z.infer<typeof ConsultarProgresoInputSchema>) {
  await getOrCreateTunnel();
  
  logAcademicOperation('consultar_progreso_academico', args);

  try {
    // Get academic history
    const historyResult = await querySIU<HistorialAcademico>(
      AcademicQueries.GET_ACADEMIC_HISTORY,
      [args.estudiante_id]
    );

    const materiasAprobadas = historyResult.rows
      .filter((h: HistorialAcademico) => h.estado === 'aprobada')
      .map((h: HistorialAcademico) => ({
        materia_codigo: h.materia,
        nota: h.nota || 0,
        estado: h.estado as any,
        fecha: h.fecha || '',
        llamado: h.llamado
      }));

    const materiasCursando = historyResult.rows
      .filter((h: HistorialAcademico) => h.estado === 'cursando')
      .map((h: HistorialAcademico) => h.materia);

    let promedio = 0;
    if (args.calcular_promedio && materiasAprobadas.length > 0) {
      const notasValidas = materiasAprobadas
        .filter((m: any) => m.nota > 0)
        .map((m: any) => m.nota);
      
      if (notasValidas.length > 0) {
        promedio = notasValidas.reduce((sum: any, nota: any) => sum + nota, 0) / notasValidas.length;
      }
    }

    const progreso = {
      estudiante_id: args.estudiante_id,
      materias_aprobadas: materiasAprobadas,
      materias_cursando: materiasCursando,
      promedio: promedio > 0 ? Math.round(promedio * 100) / 100 : undefined,
      creditos_obtenidos: materiasAprobadas.length * 6, // Estimate
      porcentaje_carrera: Math.min((materiasAprobadas.length / 40) * 100, 100) // Estimate
    };

    return {
      success: true,
      progreso,
      estadisticas: {
        total_materias_aprobadas: materiasAprobadas.length,
        total_materias_cursando: materiasCursando.length,
        promedio_calculado: promedio > 0,
        detalle_incluido: args.incluir_detalle
      }
    };

  } catch (error) {
    logger.error('Error consulting academic progress:', error);
    throw new Error(`Error consultando progreso académico: ${error}`);
  }
}

// Database Health Check Tool
async function verificarConexionBaseDatos() {
  logAcademicOperation('verificar_conexion_base_datos', {});

  try {
    await getOrCreateTunnel();
    
    const healthQuery = 'SELECT 1 as health, current_database() as db, current_user as user, version() as version';
    const result = await querySIU(healthQuery);
    
    return {
      success: true,
      conexion_activa: true,
      database_info: result.rows[0],
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    logger.error('Database connection check failed:', error);
    return {
      success: false,
      conexion_activa: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      timestamp: new Date().toISOString()
    };
  }
}

// Export all tools
export const academicTools: AcademicTool[] = [
  {
    name: 'buscar_estudiante',
    description: 'Busca estudiantes por DNI, ID, nombre o apellido en el sistema académico UGR',
    inputSchema: BuscarEstudianteInputSchema,
    handler: buscarEstudiante
  },
  {
    name: 'obtener_estudiante_por_id',
    description: 'Obtiene información detallada de un estudiante específico por su ID',
    inputSchema: z.object({ id: z.number() }),
    handler: obtenerEstudiantePorId
  },
  {
    name: 'buscar_materias',
    description: 'Busca materias por código, nombre, año o cuatrimestre',
    inputSchema: BuscarMateriaInputSchema,
    handler: buscarMaterias
  },
  {
    name: 'obtener_comisiones_por_materia',
    description: 'Obtiene todas las comisiones disponibles para una materia específica',
    inputSchema: z.object({ materia_codigo: z.string() }),
    handler: obtenerComisionesPorMateria
  },
  {
    name: 'validar_inscripcion',
    description: 'Valida si un estudiante puede inscribirse a una comisión específica (como el caso Camila)',
    inputSchema: ValidarInscripcionInputSchema,
    handler: validarInscripcion
  },
  {
    name: 'consultar_progreso_academico',
    description: 'Consulta el progreso académico de un estudiante (materias aprobadas, cursando, promedio)',
    inputSchema: ConsultarProgresoInputSchema,
    handler: consultarProgresoAcademico
  },
  {
    name: 'verificar_conexion_base_datos',
    description: 'Verifica la conexión a la base de datos SIU a través del túnel SSH',
    inputSchema: z.object({}),
    handler: verificarConexionBaseDatos
  }
];