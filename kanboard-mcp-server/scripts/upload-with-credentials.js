#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

// Server credentials
const SERVER_CONFIG = {
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY,
  password: process.env.KANBOARD_PASSWORD
};

const client = new KanboardClient({
  url: SERVER_CONFIG.url,
  apiKey: SERVER_CONFIG.apiKey
});

// All 26 tasks organized by priority
const tasksByPriority = {
  critical: [
    {
      title: 'DEV-001: Migración de Secretos a Vault',
      description: 'Eliminar TODAS las credenciales hardcodeadas del repositorio y migrar a AWS Secrets Manager o HashiCorp Vault. Incluye rotación automática de secretos y configuración de políticas de acceso.',
      team: 'DevOps',
      priority: 3,
      due_date: '2025-08-02',
      tags: 'security,vault,secrets,credentials'
    },
    {
      title: 'BACK-001: Refactoring de Seguridad',
      description: 'Eliminar credenciales hardcodeadas del código Java, implementar inyección segura de configuración via environment variables, revisar patrones de seguridad en controllers.',
      team: 'Backend',
      priority: 3,
      due_date: '2025-08-02',
      tags: 'security,refactoring,credentials'
    },
    {
      title: 'TEST-001: Suite Pruebas de Carga',
      description: 'Crear scripts K6/JMeter para pruebas de carga, escenarios de inscripción masiva (5000 usuarios), pruebas de stress en endpoints críticos.',
      team: 'QA',
      priority: 3,
      due_date: '2025-08-07',
      tags: 'load-testing,k6,jmeter,performance'
    },
    {
      title: 'TEST-002: Pruebas de Seguridad',
      description: 'Scanning automático con OWASP ZAP, penetration testing básico de APIs, validación de autenticación/autorización, pruebas de inyección SQL.',
      team: 'QA',
      priority: 3,
      due_date: '2025-08-02',
      tags: 'security,owasp,penetration,testing'
    },
    {
      title: 'ARCH-001: Revisión Arquitectura de Seguridad',
      description: 'Revisión completa de la arquitectura de seguridad, validación de principios zero-trust, evaluación de superficie de ataque, documentación de amenazas.',
      team: 'Architecture',
      priority: 3,
      due_date: '2025-08-02',
      tags: 'architecture,security,review'
    }
  ],
  
  high: [
    {
      title: 'DEV-002: Configuración Infraestructura Base',
      description: 'Setup completo de Kubernetes/Docker Swarm con namespaces, RBAC, network policies y configuración de recursos. Incluye configuración de ingress controller.',
      team: 'DevOps',
      priority: 2,
      due_date: '2025-08-07',
      tags: 'kubernetes,infrastructure,rbac'
    },
    {
      title: 'DEV-003: Pipeline CI/CD Seguro',
      description: 'Implementar pipeline con integración de gestor de secretos, escaneo de vulnerabilidades (Trivy/Snyk), pruebas automatizadas y despliegue seguro a producción.',
      team: 'DevOps',
      priority: 2,
      due_date: '2025-08-02',
      tags: 'cicd,security,pipeline'
    },
    {
      title: 'DEV-004: Alta Disponibilidad PostgreSQL',
      description: 'Configurar replicación master-slave de PostgreSQL, implementar PgBouncer para connection pooling, configurar failover automático y monitoreo de replicación.',
      team: 'DevOps',
      priority: 2,
      due_date: '2025-08-14',
      tags: 'postgresql,ha,replication'
    },
    {
      title: 'DEV-005: Stack de Monitoreo Completo',
      description: 'Implementar Prometheus + Grafana para métricas, Loki para agregación de logs, Alertmanager para notificaciones y dashboards personalizados para UGR.',
      team: 'DevOps',
      priority: 2,
      due_date: '2025-08-21',
      tags: 'prometheus,grafana,monitoring'
    },
    {
      title: 'BACK-002: Optimización Conexiones BD',
      description: 'Configurar pools de conexión para producción (HikariCP), implementar circuit breakers para SIU, optimizar timeouts y retry policies para alta concurrencia.',
      team: 'Backend',
      priority: 2,
      due_date: '2025-08-07',
      tags: 'database,performance,hikari'
    },
    {
      title: 'BACK-003: Implementación Cache Distribuido',
      description: 'Integrar Redis/Hazelcast para cache de sesiones y consultas frecuentes, implementar cache de consultas SIU, configurar TTL y estrategias de invalidación.',
      team: 'Backend',
      priority: 2,
      due_date: '2025-08-07',
      tags: 'redis,cache,performance'
    },
    {
      title: 'FRONT-001: Seguridad en Cliente',
      description: 'Implementar Content Security Policy (CSP), sanitización de inputs, validación client-side robusta, protección XSS/CSRF en formularios.',
      team: 'Frontend',
      priority: 2,
      due_date: '2025-08-02',
      tags: 'security,csp,xss,csrf'
    },
    {
      title: 'TEST-003: Pruebas Integración E2E',
      description: 'Automatización con Cypress de flujos críticos completos, pruebas de inscripciones con equivalencias, validación de integración SIU-Keycloak.',
      team: 'QA',
      priority: 2,
      due_date: '2025-08-07',
      tags: 'e2e,cypress,integration,automation'
    },
    {
      title: 'TEST-005: Validación de Performance',
      description: 'Validación de SLAs definidos (P95 < 500ms), detección automática de cuellos de botella, benchmarking contra versiones anteriores.',
      team: 'QA',
      priority: 2,
      due_date: '2025-08-21',
      tags: 'performance,sla,benchmarking'
    },
    {
      title: 'ARCH-002: Plan de Escalabilidad',
      description: 'Definición de estrategias de escalabilidad horizontal/vertical, análisis de capacidad, planificación de recursos para crecimiento, documentación técnica.',
      team: 'Architecture',
      priority: 2,
      due_date: '2025-08-21',
      tags: 'scalability,capacity,planning'
    },
    {
      title: 'ARCH-003: Definición de SLAs/SLIs',
      description: 'Definición formal de Service Level Agreements, Service Level Indicators, Error Budgets, métricas de disponibilidad y procedimientos de escalación.',
      team: 'Architecture',
      priority: 2,
      due_date: '2025-08-14',
      tags: 'sla,sli,governance,metrics'
    }
  ],
  
  medium: [
    {
      title: 'DEV-006: Backup y Disaster Recovery',
      description: 'Scripts automatizados de backup de PostgreSQL, replicación a storage secundario (S3/GCS), documentación de procedimientos de recuperación y pruebas de DR.',
      team: 'DevOps',
      priority: 1,
      due_date: '2025-08-21',
      tags: 'backup,disaster-recovery,s3'
    },
    {
      title: 'BACK-004: Rate Limiting y Throttling',
      description: 'Implementar límites por endpoint usando Micronaut Rate Limiting, protección contra DDoS, configurar diferentes límites por tipo de usuario y endpoint.',
      team: 'Backend',
      priority: 1,
      due_date: '2025-08-14',
      tags: 'rate-limiting,security,ddos'
    },
    {
      title: 'BACK-005: Métricas y Health Checks',
      description: 'Exponer métricas Prometheus en todos los servicios, health checks detallados para SIU/Keycloak/DB, métricas de negocio (inscripciones, usuarios activos).',
      team: 'Backend',
      priority: 1,
      due_date: '2025-08-14',
      tags: 'prometheus,metrics,health'
    },
    {
      title: 'BACK-006: Optimización de Queries',
      description: 'Análisis de queries lentas en logs, agregar índices faltantes en PostgreSQL, optimizar consultas del sistema de equivalencias, análisis de N+1 queries.',
      team: 'Backend',
      priority: 1,
      due_date: '2025-08-21',
      tags: 'sql,performance,optimization'
    },
    {
      title: 'FRONT-002: Manejo Global de Errores',
      description: 'Implementar interceptores globales HTTP, retry policies para APIs, manejo elegante de errores de red, fallbacks para funcionalidad offline.',
      team: 'Frontend',
      priority: 1,
      due_date: '2025-08-07',
      tags: 'error-handling,interceptors,retry'
    },
    {
      title: 'FRONT-003: Optimización Performance',
      description: 'Implementar lazy loading de componentes, compresión de assets, tree shaking, code splitting por rutas, optimización de bundle size.',
      team: 'Frontend',
      priority: 1,
      due_date: '2025-08-07',
      tags: 'performance,lazy-loading,optimization'
    },
    {
      title: 'FRONT-005: Monitoreo Frontend',
      description: 'Integración con Sentry para error tracking, analytics de performance (Core Web Vitals), user session recording, métricas de usabilidad.',
      team: 'Frontend',
      priority: 1,
      due_date: '2025-08-14',
      tags: 'sentry,analytics,monitoring'
    },
    {
      title: 'TEST-004: Chaos Engineering',
      description: 'Implementar pruebas de chaos con herramientas como Chaos Monkey, simulación de fallos de red/BD, pruebas de recuperación automática.',
      team: 'QA',
      priority: 1,
      due_date: '2025-08-14',
      tags: 'chaos,reliability,fault-tolerance'
    }
  ],
  
  low: [
    {
      title: 'FRONT-004: PWA y Offline Support',
      description: 'Implementar service workers, estrategias de cache para funcionalidad offline, notificaciones push, manifest para instalación como app nativa.',
      team: 'Frontend',
      priority: 0,
      due_date: '2025-08-21',
      tags: 'pwa,offline,service-worker'
    },
    {
      title: 'TEST-006: Documentación de Testing',
      description: 'Creación de casos de prueba detallados, reportes de calidad automatizados, documentación de procedimientos de testing, matriz de trazabilidad.',
      team: 'QA',
      priority: 0,
      due_date: '2025-08-21',
      tags: 'documentation,test-cases,reports'
    }
  ]
};

async function testConnection() {
  try {
    console.log('🔍 Probando conexión con credenciales completas...');
    const projects = await client.getAllProjects();
    console.log('✅ Conexión exitosa!');
    return true;
  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    return false;
  }
}

async function createProjectStructure(projectId) {
  console.log('🏗️ Creando estructura completa del proyecto...');
  
  // Create columns
  const requiredColumns = [
    { name: 'Backlog', description: 'Tareas pendientes de planificar' },
    { name: 'Sprint 1', description: 'Tareas críticas y de alta prioridad' },
    { name: 'Sprint 2', description: 'Tareas de optimización y mejoras' },
    { name: 'En Progreso', description: 'Tareas en desarrollo activo' },
    { name: 'Testing', description: 'Tareas en fase de pruebas' },
    { name: 'Done', description: 'Tareas completadas' }
  ];

  const columns = await client.getColumns(projectId);
  const existingColumns = columns.map(c => c.title);
  
  for (const column of requiredColumns) {
    if (!existingColumns.includes(column.name)) {
      await client.addColumn(projectId, column.name, 0, column.description);
      console.log(`✅ Columna creada: ${column.name}`);
    }
  }

  // Create swimlanes for teams
  const requiredSwimlanes = [
    { name: 'DevOps', description: 'Infraestructura, CI/CD y deployment' },
    { name: 'Backend', description: 'Desarrollo del servidor y APIs' },
    { name: 'Frontend', description: 'Desarrollo de la interfaz de usuario' },
    { name: 'QA', description: 'Testing y aseguramiento de calidad' },
    { name: 'Architecture', description: 'Diseño arquitectónico y governance' }
  ];

  const swimlanes = await client.getAllSwimlanes(projectId);
  const existingSwimlanes = swimlanes.map(s => s.name);
  
  for (const swimlane of requiredSwimlanes) {
    if (!existingSwimlanes.includes(swimlane.name)) {
      await client.addSwimlane(projectId, swimlane.name, swimlane.description);
      console.log(`✅ Swimlane creado: ${swimlane.name}`);
    }
  }

  return { columns: await client.getColumns(projectId), swimlanes: await client.getAllSwimlanes(projectId) };
}

async function uploadAllTasks() {
  try {
    console.log('🎯 Iniciando subida completa de tareas UGR.conecta');
    console.log(`📡 Servidor: ${SERVER_CONFIG.url}`);
    console.log(`🔑 API Key: ${SERVER_CONFIG.apiKey ? SERVER_CONFIG.apiKey.substring(0, 10) + '...' : 'Not configured'}`);
    console.log(`🔐 Password configurado: ${SERVER_CONFIG.password ? SERVER_CONFIG.password.substring(0, 4) + '...' : 'Not configured'}`);
    console.log('');

    // Test connection
    const connected = await testConnection();
    if (!connected) {
      console.error('💥 No se pudo establecer conexión. Verifica credenciales.');
      process.exit(1);
    }

    // Get or create project
    console.log('📦 Configurando proyecto...');
    const projects = await client.getAllProjects();
    let project = projects.find(p => p.name === 'UGR.conecta');
    
    if (!project) {
      console.log('📦 Creando proyecto UGR.conecta...');
      const projectId = await client.createProject(
        'UGR.conecta', 
        'Sistema de inscripciones universitarias - Gestión de desarrollo técnico'
      );
      project = await client.getProject(projectId);
      console.log(`✅ Proyecto creado: ${project.name} (ID: ${project.id})`);
    } else {
      console.log(`📦 Usando proyecto existente: ${project.name} (ID: ${project.id})`);
    }

    const projectId = parseInt(project.id);

    // Create structure
    const { columns, swimlanes } = await createProjectStructure(projectId);
    
    // Create maps for easy lookup
    const columnMap = {};
    columns.forEach(col => columnMap[col.title] = col.id);
    
    const swimlaneMap = {};
    swimlanes.forEach(sl => swimlaneMap[sl.name] = sl.id);

    // Upload tasks by priority
    let totalSuccess = 0;
    let totalErrors = 0;

    for (const [priorityLevel, tasks] of Object.entries(tasksByPriority)) {
      console.log(`\n🔥 Subiendo tareas ${priorityLevel.toUpperCase()} (${tasks.length} tareas):`);
      
      for (const task of tasks) {
        try {
          const columnId = task.priority >= 2 ? columnMap['Sprint 1'] : columnMap['Sprint 2'] || columnMap['Backlog'];
          const swimlaneId = swimlaneMap[task.team] || 0;
          
          const taskOptions = {
            description: task.description,
            priority: task.priority,
            column_id: parseInt(columnId),
            swimlane_id: parseInt(swimlaneId),
            due_date: task.due_date
          };

          const taskId = await client.createTask(projectId, task.title, taskOptions);
          console.log(`  ✅ ${task.title.split(':')[0]} - ${task.team}`);
          totalSuccess++;
          
          // Small delay to avoid overwhelming the server
          await new Promise(resolve => setTimeout(resolve, 300));
          
        } catch (error) {
          console.error(`  ❌ Error: ${task.title.split(':')[0]} - ${error.message}`);
          totalErrors++;
        }
      }
    }

    console.log('\n📊 RESUMEN FINAL:');
    console.log(`✅ Tareas creadas exitosamente: ${totalSuccess}`);
    console.log(`❌ Errores encontrados: ${totalErrors}`);
    console.log(`📦 Total procesadas: ${totalSuccess + totalErrors}`);
    console.log(`🎯 Proyecto: UGR.conecta (ID: ${projectId})`);
    
    if (totalSuccess > 0) {
      console.log('\n🎉 ¡SUBIDA COMPLETADA EXITOSAMENTE!');
      console.log(`🔗 Accede a tu Kanboard: ${SERVER_CONFIG.url}/?controller=BoardViewController&action=show&project_id=${projectId}`);
      console.log('\n📋 Distribución de tareas:');
      console.log(`   🔥 Críticas: ${tasksByPriority.critical.length} tareas`);
      console.log(`   ⚡ Alta prioridad: ${tasksByPriority.high.length} tareas`);
      console.log(`   📊 Media prioridad: ${tasksByPriority.medium.length} tareas`);
      console.log(`   📝 Baja prioridad: ${tasksByPriority.low.length} tareas`);
    }

  } catch (error) {
    console.error('💥 Error durante el proceso:', error.message);
    process.exit(1);
  }
}

uploadAllTasks();