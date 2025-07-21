import { z } from 'zod';

// Database connection configuration
export const DatabaseConfigSchema = z.object({
  host: z.string().default('localhost'),
  port: z.number().default(5432),
  database: z.string(),
  username: z.string(),
  password: z.string(),
  schema: z.string().optional(),
  ssl: z.boolean().default(false),
  max_connections: z.number().default(10),
  connection_timeout: z.number().default(30000)
});

export type DatabaseConfig = z.infer<typeof DatabaseConfigSchema>;

// Query result wrapper
export interface QueryResult<T = any> {
  rows: T[];
  rowCount: number;
  command: string;
  fields?: any[];
}

// Academic database entities (matching the Micronaut entities)
export interface AlumnoAcademico {
  alumno: number;
  dni: string;
  nombre: string;
  apellido: string;
  email?: string;
  propuesta: number;
  propuesta_codigo: string;
  propuesta_nombre: string;
  estado: string; // 'A', 'P', 'I'
  regular: string; // 'S', 'N'
  fecha_ingreso?: string;
  titulo_habilitante?: string;
}

export interface MateriaComision {
  comision: number;
  materia: string;
  nombre_materia: string;
  docente?: string;
  anio: number;
  cuatrimestre: number;
  estado_inscripcion: string;
  cupo_total?: number;
  cupo_disponible?: number;
  inscriptos?: number;
}

export interface InscripcionCursada {
  alumno: number;
  comision: number;
  tipo: string; // 'I', 'R'
  prioridad: number;
  fecha_inscripcion?: string;
  estado?: string;
}

export interface HistorialAcademico {
  alumno: number;
  materia: string;
  nota?: number;
  estado: string; // 'aprobada', 'desaprobada', 'cursando', 'regular'
  fecha?: string;
  llamado?: number;
}

// Connection pools for multiple databases
export interface DatabasePools {
  main: any; // pg.Pool for main database
  siu: any;  // pg.Pool for SIU database
}

// Query builders for common operations
export const AcademicQueries = {
  // Student queries
  FIND_STUDENT_BY_ID: `
    SELECT aa.alumno, aa.dni, aa.nombre, aa.apellido, aa.email,
           aa.propuesta, aa.propuesta_codigo, aa.propuesta_nombre,
           aa.estado, aa.regular, aa.fecha_ingreso, aa.titulo_habilitante
    FROM negocio.alumnos_academicos aa
    WHERE aa.alumno = $1
  `,
  
  FIND_STUDENT_BY_DNI: `
    SELECT aa.alumno, aa.dni, aa.nombre, aa.apellido, aa.email,
           aa.propuesta, aa.propuesta_codigo, aa.propuesta_nombre,
           aa.estado, aa.regular, aa.fecha_ingreso, aa.titulo_habilitante
    FROM negocio.alumnos_academicos aa
    WHERE aa.dni = $1
  `,
  
  SEARCH_STUDENTS: `
    SELECT aa.alumno, aa.dni, aa.nombre, aa.apellido, aa.email,
           aa.propuesta, aa.propuesta_codigo, aa.propuesta_nombre,
           aa.estado, aa.regular, aa.fecha_ingreso, aa.titulo_habilitante
    FROM negocio.alumnos_academicos aa
    WHERE ($1::text IS NULL OR aa.dni ILIKE '%' || $1 || '%')
      AND ($2::text IS NULL OR aa.nombre ILIKE '%' || $2 || '%')
      AND ($3::text IS NULL OR aa.apellido ILIKE '%' || $3 || '%')
    ORDER BY aa.apellido, aa.nombre
    LIMIT 50
  `,

  // Subject and commission queries
  FIND_COMMISSION_BY_ID: `
    SELECT mc.comision, mc.materia, mc.nombre_materia, mc.docente,
           mc.anio, mc.cuatrimestre, mc.estado_inscripcion,
           mc.cupo_total, mc.cupo_disponible, mc.inscriptos
    FROM negocio.materias_comisiones mc
    WHERE mc.comision = $1
  `,
  
  FIND_SUBJECTS_BY_CRITERIA: `
    SELECT DISTINCT mc.materia, mc.nombre_materia, mc.anio, mc.cuatrimestre
    FROM negocio.materias_comisiones mc
    WHERE ($1::text IS NULL OR mc.materia = $1)
      AND ($2::text IS NULL OR mc.nombre_materia ILIKE '%' || $2 || '%')
      AND ($3::integer IS NULL OR mc.anio = $3)
      AND ($4::integer IS NULL OR mc.cuatrimestre = $4)
    ORDER BY mc.anio, mc.cuatrimestre, mc.materia
  `,

  // Enrollment validation queries
  CHECK_ENROLLMENT_EXISTS: `
    SELECT ic.alumno, ic.comision, ic.tipo, ic.prioridad
    FROM negocio.inscripciones_cursadas ic
    WHERE ic.alumno = $1 AND ic.comision = $2
  `,
  
  CHECK_STUDENT_ACTIVE: `
    SELECT aa.estado, aa.regular
    FROM negocio.alumnos_academicos aa
    WHERE aa.alumno = $1 AND aa.estado = 'A'
  `,
  
  GET_STUDENT_ENROLLMENTS: `
    SELECT ic.comision, mc.materia, mc.nombre_materia, ic.tipo, ic.prioridad
    FROM negocio.inscripciones_cursadas ic
    JOIN negocio.materias_comisiones mc ON ic.comision = mc.comision
    WHERE ic.alumno = $1
    ORDER BY mc.anio, mc.cuatrimestre, mc.materia
  `,

  // Academic progress queries
  GET_ACADEMIC_HISTORY: `
    SELECT ha.materia, ha.nota, ha.estado, ha.fecha, ha.llamado
    FROM negocio.historial_academico ha
    WHERE ha.alumno = $1
    ORDER BY ha.fecha DESC
  `,
  
  GET_APPROVED_SUBJECTS: `
    SELECT ha.materia, ha.nota, ha.fecha
    FROM negocio.historial_academico ha
    WHERE ha.alumno = $1 AND ha.estado = 'aprobada'
    ORDER BY ha.fecha DESC
  `,

  // Schedule conflict detection
  GET_STUDENT_SCHEDULE: `
    SELECT mc.comision, mc.materia, mc.nombre_materia,
           h.dia, h.hora_inicio, h.hora_fin, h.aula
    FROM negocio.inscripciones_cursadas ic
    JOIN negocio.materias_comisiones mc ON ic.comision = mc.comision
    LEFT JOIN negocio.horarios h ON mc.comision = h.comision
    WHERE ic.alumno = $1
    ORDER BY h.dia, h.hora_inicio
  `,
  
  CHECK_SCHEDULE_CONFLICTS: `
    SELECT mc.comision, mc.materia, h.dia, h.hora_inicio, h.hora_fin
    FROM negocio.materias_comisiones mc
    JOIN negocio.horarios h ON mc.comision = h.comision
    WHERE mc.comision = $1
      AND EXISTS (
        SELECT 1 FROM negocio.inscripciones_cursadas ic2
        JOIN negocio.materias_comisiones mc2 ON ic2.comision = mc2.comision
        JOIN negocio.horarios h2 ON mc2.comision = h2.comision
        WHERE ic2.alumno = $2
          AND h2.dia = h.dia
          AND h2.hora_inicio < h.hora_fin
          AND h2.hora_fin > h.hora_inicio
      )
  `
} as const;