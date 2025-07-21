import { z } from 'zod';

// Basic Types
export const EstudianteSchema = z.object({
  id: z.number(),
  dni: z.string(),
  nombre: z.string(),
  apellido: z.string(),
  email: z.string().email().optional(),
  estado: z.enum(['A', 'P', 'I']), // Activo, Pasivo, Inactivo
  regular: z.enum(['S', 'N']), // Si, No
  propuesta_codigo: z.string(),
  propuesta_nombre: z.string(),
  titulo_habilitante: z.string().optional(),
  fecha_ingreso: z.string().optional()
});

export const MateriaSchema = z.object({
  codigo: z.string(),
  nombre: z.string(),
  anio: z.number(),
  cuatrimestre: z.number(),
  creditos: z.number().optional(),
  tipo: z.enum(['obligatoria', 'optativa', 'especial', 'virtual']),
  estado: z.string()
});

export const ComisionSchema = z.object({
  id: z.number(),
  codigo: z.string(),
  materia_codigo: z.string(),
  docente: z.string().optional(),
  horarios: z.array(z.object({
    dia: z.string(),
    hora_inicio: z.string(),
    hora_fin: z.string(),
    aula: z.string().optional()
  })).optional(),
  cupo_total: z.number().optional(),
  cupo_disponible: z.number().optional(),
  estado_inscripcion: z.string()
});

export const InscripcionSchema = z.object({
  estudiante_id: z.number(),
  comision_id: z.number(),
  tipo: z.enum(['I', 'R']), // Inscripción, Regularización
  prioridad: z.number().min(1).max(5),
  fecha_inscripcion: z.string().optional(),
  estado: z.string().optional()
});

// Validation Types
export const ValidacionSeveridadSchema = z.enum(['ERROR', 'WARNING', 'INFO']);

export const ValidacionDetalleSchema = z.object({
  codigo: z.string(),
  mensaje: z.string(),
  severidad: ValidacionSeveridadSchema,
  contexto: z.record(z.any()).optional()
});

export const ResultadoValidacionSchema = z.object({
  puede_inscribirse: z.boolean(),
  estado: z.enum(['APROBADO', 'RECHAZADO', 'APROBADO_CON_ADVERTENCIAS']),
  errores: z.array(ValidacionDetalleSchema),
  advertencias: z.array(ValidacionDetalleSchema),
  informaciones: z.array(ValidacionDetalleSchema),
  resumen: z.string(),
  fecha_validacion: z.string()
});

// Progress Types
export const CalificacionSchema = z.object({
  materia_codigo: z.string(),
  nota: z.number().min(1).max(10),
  estado: z.enum(['aprobada', 'desaprobada', 'cursando', 'regular']),
  fecha: z.string(),
  llamado: z.number().optional()
});

export const ProgresoAcademicoSchema = z.object({
  estudiante_id: z.number(),
  materias_aprobadas: z.array(CalificacionSchema),
  materias_cursando: z.array(z.string()),
  promedio: z.number().optional(),
  creditos_obtenidos: z.number().optional(),
  porcentaje_carrera: z.number().optional()
});

// Export types
export type Estudiante = z.infer<typeof EstudianteSchema>;
export type Materia = z.infer<typeof MateriaSchema>;
export type Comision = z.infer<typeof ComisionSchema>;
export type Inscripcion = z.infer<typeof InscripcionSchema>;
export type ValidacionDetalle = z.infer<typeof ValidacionDetalleSchema>;
export type ResultadoValidacion = z.infer<typeof ResultadoValidacionSchema>;
export type Calificacion = z.infer<typeof CalificacionSchema>;
export type ProgresoAcademico = z.infer<typeof ProgresoAcademicoSchema>;

// Input schemas for tools
export const BuscarEstudianteInputSchema = z.object({
  dni: z.string().optional(),
  id: z.number().optional(),
  nombre: z.string().optional(),
  apellido: z.string().optional()
}).refine(data => Object.values(data).some(v => v !== undefined), {
  message: "Al menos un criterio de búsqueda es requerido"
});

export const ValidarInscripcionInputSchema = z.object({
  estudiante_id: z.number(),
  comision_id: z.number(),
  tipo: z.enum(['I', 'R']),
  prioridad: z.number().min(1).max(5).default(1),
  validacion_completa: z.boolean().default(true)
});

export const BuscarMateriaInputSchema = z.object({
  codigo: z.string().optional(),
  nombre: z.string().optional(),
  anio: z.number().optional(),
  cuatrimestre: z.number().optional(),
  tipo: z.enum(['obligatoria', 'optativa', 'especial', 'virtual']).optional()
}).refine(data => Object.values(data).some(v => v !== undefined), {
  message: "Al menos un criterio de búsqueda es requerido"
});

export const ConsultarProgresoInputSchema = z.object({
  estudiante_id: z.number(),
  incluir_detalle: z.boolean().default(true),
  calcular_promedio: z.boolean().default(true)
});