#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL || 'http://localhost',
  apiKey: process.env.KANBOARD_API_KEY
});

// Simplified task data structure
const taskBatches = {
  'Sprint 1 - Críticas': [
    {
      title: 'DEV-001: Migración de Secretos a Vault',
      description: 'Eliminar TODAS las credenciales hardcodeadas del repositorio y migrar a AWS Secrets Manager o HashiCorp Vault. Incluye rotación automática de secretos y configuración de políticas de acceso.',
      swimlane: 'DevOps',
      priority: 3,
      due_date: '2025-08-02'
    },
    {
      title: 'DEV-002: Configuración Infraestructura Base',
      description: 'Setup completo de Kubernetes/Docker Swarm con namespaces, RBAC, network policies y configuración de recursos. Incluye configuración de ingress controller.',
      swimlane: 'DevOps',
      priority: 2,
      due_date: '2025-08-07'
    },
    {
      title: 'DEV-003: Pipeline CI/CD Seguro',
      description: 'Implementar pipeline con integración de gestor de secretos, escaneo de vulnerabilidades (Trivy/Snyk), pruebas automatizadas y despliegue seguro a producción.',
      swimlane: 'DevOps',
      priority: 2,
      due_date: '2025-08-02'
    },
    {
      title: 'BACK-001: Refactoring de Seguridad',
      description: 'Eliminar credenciales hardcodeadas del código Java, implementar inyección segura de configuración via environment variables, revisar patrones de seguridad en controllers.',
      swimlane: 'Backend',
      priority: 3,
      due_date: '2025-08-02'
    },
    {
      title: 'BACK-002: Optimización Conexiones BD',
      description: 'Configurar pools de conexión para producción (HikariCP), implementar circuit breakers para SIU, optimizar timeouts y retry policies para alta concurrencia.',
      swimlane: 'Backend',
      priority: 2,
      due_date: '2025-08-07'
    },
    {
      title: 'BACK-003: Implementación Cache Distribuido',
      description: 'Integrar Redis/Hazelcast para cache de sesiones y consultas frecuentes, implementar cache de consultas SIU, configurar TTL y estrategias de invalidación.',
      swimlane: 'Backend',
      priority: 2,
      due_date: '2025-08-07'
    },
    {
      title: 'FRONT-001: Seguridad en Cliente',
      description: 'Implementar Content Security Policy (CSP), sanitización de inputs, validación client-side robusta, protección XSS/CSRF en formularios.',
      swimlane: 'Frontend',
      priority: 2,
      due_date: '2025-08-02'
    },
    {
      title: 'FRONT-002: Manejo Global de Errores',
      description: 'Implementar interceptores globales HTTP, retry policies para APIs, manejo elegante de errores de red, fallbacks para funcionalidad offline.',
      swimlane: 'Frontend',
      priority: 1,
      due_date: '2025-08-07'
    },
    {
      title: 'FRONT-003: Optimización Performance',
      description: 'Implementar lazy loading de componentes, compresión de assets, tree shaking, code splitting por rutas, optimización de bundle size.',
      swimlane: 'Frontend',
      priority: 1,
      due_date: '2025-08-07'
    },
    {
      title: 'TEST-001: Suite Pruebas de Carga',
      description: 'Crear scripts K6/JMeter para pruebas de carga, escenarios de inscripción masiva (5000 usuarios), pruebas de stress en endpoints críticos.',
      swimlane: 'QA',
      priority: 3,
      due_date: '2025-08-07'
    },
    {
      title: 'TEST-002: Pruebas de Seguridad',
      description: 'Scanning automático con OWASP ZAP, penetration testing básico de APIs, validación de autenticación/autorización, pruebas de inyección SQL.',
      swimlane: 'QA',
      priority: 3,
      due_date: '2025-08-02'
    },
    {
      title: 'TEST-003: Pruebas Integración E2E',
      description: 'Automatización con Cypress de flujos críticos completos, pruebas de inscripciones con equivalencias, validación de integración SIU-Keycloak.',
      swimlane: 'QA',
      priority: 2,
      due_date: '2025-08-07'
    },
    {
      title: 'ARCH-001: Revisión Arquitectura de Seguridad',
      description: 'Revisión completa de la arquitectura de seguridad, validación de principios zero-trust, evaluación de superficie de ataque, documentación de amenazas.',
      swimlane: 'Architecture',
      priority: 3,
      due_date: '2025-08-02'
    }
  ],
  
  'Sprint 2 - Optimización': [
    {
      title: 'DEV-004: Alta Disponibilidad PostgreSQL',
      description: 'Configurar replicación master-slave de PostgreSQL, implementar PgBouncer para connection pooling, configurar failover automático y monitoreo de replicación.',
      swimlane: 'DevOps',
      priority: 2,
      due_date: '2025-08-14'
    },
    {
      title: 'DEV-005: Stack de Monitoreo Completo',
      description: 'Implementar Prometheus + Grafana para métricas, Loki para agregación de logs, Alertmanager para notificaciones y dashboards personalizados para UGR.',
      swimlane: 'DevOps',
      priority: 2,
      due_date: '2025-08-21'
    },
    {
      title: 'DEV-006: Backup y Disaster Recovery',
      description: 'Scripts automatizados de backup de PostgreSQL, replicación a storage secundario (S3/GCS), documentación de procedimientos de recuperación y pruebas de DR.',
      swimlane: 'DevOps',
      priority: 1,
      due_date: '2025-08-21'
    },
    {
      title: 'BACK-004: Rate Limiting y Throttling',
      description: 'Implementar límites por endpoint usando Micronaut Rate Limiting, protección contra DDoS, configurar diferentes límites por tipo de usuario y endpoint.',
      swimlane: 'Backend',
      priority: 1,
      due_date: '2025-08-14'
    },
    {
      title: 'BACK-005: Métricas y Health Checks',
      description: 'Exponer métricas Prometheus en todos los servicios, health checks detallados para SIU/Keycloak/DB, métricas de negocio (inscripciones, usuarios activos).',
      swimlane: 'Backend',
      priority: 1,
      due_date: '2025-08-14'
    },
    {
      title: 'BACK-006: Optimización de Queries',
      description: 'Análisis de queries lentas en logs, agregar índices faltantes en PostgreSQL, optimizar consultas del sistema de equivalencias, análisis de N+1 queries.',
      swimlane: 'Backend',
      priority: 1,
      due_date: '2025-08-21'
    },
    {
      title: 'FRONT-004: PWA y Offline Support',
      description: 'Implementar service workers, estrategias de cache para funcionalidad offline, notificaciones push, manifest para instalación como app nativa.',
      swimlane: 'Frontend',
      priority: 0,
      due_date: '2025-08-21'
    },
    {
      title: 'FRONT-005: Monitoreo Frontend',
      description: 'Integración con Sentry para error tracking, analytics de performance (Core Web Vitals), user session recording, métricas de usabilidad.',
      swimlane: 'Frontend',
      priority: 1,
      due_date: '2025-08-14'
    },
    {
      title: 'TEST-004: Chaos Engineering',
      description: 'Implementar pruebas de chaos con herramientas como Chaos Monkey, simulación de fallos de red/BD, pruebas de recuperación automática.',
      swimlane: 'QA',
      priority: 1,
      due_date: '2025-08-14'
    },
    {
      title: 'TEST-005: Validación de Performance',
      description: 'Validación de SLAs definidos (P95 < 500ms), detección automática de cuellos de botella, benchmarking contra versiones anteriores.',
      swimlane: 'QA',
      priority: 2,
      due_date: '2025-08-21'
    },
    {
      title: 'TEST-006: Documentación de Testing',
      description: 'Creación de casos de prueba detallados, reportes de calidad automatizados, documentación de procedimientos de testing, matriz de trazabilidad.',
      swimlane: 'QA',
      priority: 0,
      due_date: '2025-08-21'
    },
    {
      title: 'ARCH-002: Plan de Escalabilidad',
      description: 'Definición de estrategias de escalabilidad horizontal/vertical, análisis de capacidad, planificación de recursos para crecimiento, documentación técnica.',
      swimlane: 'Architecture',
      priority: 2,
      due_date: '2025-08-21'
    },
    {
      title: 'ARCH-003: Definición de SLAs/SLIs',
      description: 'Definición formal de Service Level Agreements, Service Level Indicators, Error Budgets, métricas de disponibilidad y procedimientos de escalación.',
      swimlane: 'Architecture',
      priority: 2,
      due_date: '2025-08-14'
    }
  ]
};

async function uploadTasksInBatches() {
  try {
    console.log('🚀 Iniciando subida de tareas en lotes...');
    
    // Get project
    const projects = await client.getAllProjects();
    const project = projects.find(p => p.name === 'UGR.conecta');
    
    if (!project) {
      console.error('❌ Proyecto UGR.conecta no encontrado. Ejecuta primero create-project-structure.js');
      process.exit(1);
    }

    const projectId = parseInt(project.id);
    console.log(`📦 Usando proyecto: ${project.name} (ID: ${projectId})`);

    // Get columns and swimlanes
    const columns = await client.getColumns(projectId);
    const swimlanes = await client.getAllSwimlanes(projectId);
    
    const columnMap = {};
    columns.forEach(col => columnMap[col.title] = col.id);
    
    const swimlaneMap = {};
    swimlanes.forEach(sl => swimlaneMap[sl.name] = sl.id);

    let totalSuccess = 0;
    let totalErrors = 0;

    // Upload tasks by batch
    for (const [batchName, tasks] of Object.entries(taskBatches)) {
      console.log(`\n📋 Subiendo lote: ${batchName} (${tasks.length} tareas)`);
      
      const columnName = batchName.includes('Sprint 1') ? 'Sprint 1' : 'Sprint 2';
      const columnId = columnMap[columnName];
      
      if (!columnId) {
        console.error(`❌ Columna ${columnName} no encontrada`);
        continue;
      }

      for (const task of tasks) {
        try {
          const swimlaneId = swimlaneMap[task.swimlane] || 0;
          
          const taskOptions = {
            description: task.description,
            priority: task.priority,
            column_id: columnId,
            swimlane_id: swimlaneId,
            due_date: task.due_date
          };

          const taskId = await client.createTask(projectId, task.title, taskOptions);
          console.log(`  ✅ ${task.title.split(':')[0]}`);
          totalSuccess++;
          
          // Small delay
          await new Promise(resolve => setTimeout(resolve, 200));
          
        } catch (error) {
          console.error(`  ❌ Error: ${task.title.split(':')[0]} - ${error.message}`);
          totalErrors++;
        }
      }
    }

    console.log('\n📊 Resumen final:');
    console.log(`✅ Tareas creadas: ${totalSuccess}`);
    console.log(`❌ Errores: ${totalErrors}`);
    console.log(`📦 Total procesadas: ${totalSuccess + totalErrors}`);
    
    if (totalSuccess > 0) {
      console.log('\n🎉 ¡Tareas subidas exitosamente a UGR.conecta!');
    }

  } catch (error) {
    console.error('💥 Error durante la subida:', error.message);
    process.exit(1);
  }
}

uploadTasksInBatches();