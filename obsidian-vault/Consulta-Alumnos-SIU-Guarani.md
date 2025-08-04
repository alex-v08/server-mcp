# Consulta de Alumnos SIU-Guarani

## Información de la Base de Datos
- **Base de Datos:** PostgreSQL
- **Host:** localhost
- **Puerto:** 15432
- **Base:** guarani_0321
- **Schema:** negocio
- **Usuario:** postgres

## Resultados de la Consulta

### Total de Alumnos
**34,442 alumnos** registrados en el sistema SIU-Guarani

### Distribución por Estado
- **Alumnos regulares:** 34,442 (100%)
- **Alumnos no regulares:** 0 (0%)

## Detalles Técnicos

### Tabla Consultada
- **Tabla principal:** `sga_alumnos`
- **Schema:** `negocio`

### Consulta SQL Ejecutada
```sql
SET search_path TO negocio; 
SELECT COUNT(*) as total_alumnos FROM sga_alumnos;

SELECT 
  COUNT(*) as total_alumnos,
  COUNT(CASE WHEN regular = 'S' THEN 1 END) as alumnos_regulares,
  COUNT(CASE WHEN regular = 'N' THEN 1 END) as alumnos_no_regulares
FROM sga_alumnos;
```

### Estructura de la Tabla `sga_alumnos`
- `alumno` - ID del alumno
- `legajo` - Número de legajo
- `persona` - Referencia a datos personales
- `propuesta` - Propuesta académica
- `plan_version` - Versión del plan de estudios
- `ubicacion` - Ubicación del alumno
- `modalidad` - Modalidad de cursada
- `division` - División/turno
- `anio_cursada` - Año de cursada
- `cnt_readmisiones` - Contador de readmisiones
- `regular` - Estado regular (S/N)
- `calidad` - Calidad del alumno
- `coeficiente` - Coeficiente académico

## Observaciones
- Todos los alumnos en la base de datos aparecen marcados como regulares
- La consulta se ejecutó el 3 de agosto de 2025
- No se encontraron alumnos con estado no regular

## Tags
#siu-guarani #base-datos #postgresql #alumnos #consulta

---
*Última actualización: 2025-08-03*