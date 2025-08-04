#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL || 'http://localhost',
  apiKey: process.env.KANBOARD_API_KEY
});

const tasks = [
  {
    reference: "DEV-001",
    title: "Migración de Secretos a Vault",
    description: "Eliminar TODAS las credenciales hardcodeadas del repositorio y migrar a AWS Secrets Manager o HashiCorp Vault. Incluye rotación automática de secretos y configuración de políticas de acceso.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 1",
    category: "Security",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "Critical",
    status: "To Do",
    tags: "security,vault,secrets,credentials"
  },
  {
    reference: "DEV-002",
    title: "Configuración Infraestructura Base",
    description: "Setup completo de Kubernetes/Docker Swarm con namespaces, RBAC, network policies y configuración de recursos. Incluye configuración de ingress controller.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 1",
    category: "Infrastructure",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "High",
    status: "To Do",
    tags: "kubernetes,infrastructure,rbac"
  },
  {
    reference: "DEV-003",
    title: "Pipeline CI/CD Seguro",
    description: "Implementar pipeline con integración de gestor de secretos, escaneo de vulnerabilidades (Trivy/Snyk), pruebas automatizadas y despliegue seguro a producción.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 1",
    category: "CI/CD",
    swimlane: "DevOps",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "High",
    status: "To Do",
    tags: "cicd,security,pipeline"
  },
  {
    reference: "DEV-004",
    title: "Alta Disponibilidad PostgreSQL",
    description: "Configurar replicación master-slave de PostgreSQL, implementar PgBouncer para connection pooling, configurar failover automático y monitoreo de replicación.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 2",
    category: "Database",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "High",
    status: "To Do",
    tags: "postgresql,ha,replication"
  },
  {
    reference: "DEV-005",
    title: "Stack de Monitoreo Completo",
    description: "Implementar Prometheus + Grafana para métricas, Loki para agregación de logs, Alertmanager para notificaciones y dashboards personalizados para UGR.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 2",
    category: "Monitoring",
    swimlane: "DevOps",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-21",
    priority: "High",
    status: "To Do",
    tags: "prometheus,grafana,monitoring"
  },
  {
    reference: "DEV-006",
    title: "Backup y Disaster Recovery",
    description: "Scripts automatizados de backup de PostgreSQL, replicación a storage secundario (S3/GCS), documentación de procedimientos de recuperación y pruebas de DR.",
    assignee: "devops-team",
    creator: "architect",
    color: "Blue",
    column: "Sprint 2",
    category: "Backup",
    swimlane: "DevOps",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-14",
    dueDate: "2025-08-21",
    priority: "Medium",
    status: "To Do",
    tags: "backup,disaster-recovery,s3"
  },
  {
    reference: "BACK-001",
    title: "Refactoring de Seguridad",
    description: "Eliminar credenciales hardcodeadas del código Java, implementar inyección segura de configuración via environment variables, revisar patrones de seguridad en controllers.",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 1",
    category: "Security",
    swimlane: "Backend",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "Critical",
    status: "To Do",
    tags: "security,refactoring,credentials"
  },
  {
    reference: "BACK-002",
    title: "Optimización Conexiones BD",
    description: "Configurar pools de conexión para producción (HikariCP), implementar circuit breakers para SIU, optimizar timeouts y retry policies para alta concurrencia.",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 1",
    category: "Performance",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "High",
    status: "To Do",
    tags: "database,performance,hikari"
  },
  {
    reference: "BACK-003",
    title: "Implementación Cache Distribuido",
    description: "Integrar Redis/Hazelcast para cache de sesiones y consultas frecuentes, implementar cache de consultas SIU, configurar TTL y estrategias de invalidación.",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 1",
    category: "Performance",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "High",
    status: "To Do",
    tags: "redis,cache,performance"
  },
  {
    reference: "BACK-004",
    title: "Rate Limiting y Throttling",
    description: "Implementar límites por endpoint usando Micronaut Rate Limiting, protección contra DDoS, configurar diferentes límites por tipo de usuario y endpoint.",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 2",
    category: "Security",
    swimlane: "Backend",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "Medium",
    status: "To Do",
    tags: "rate-limiting,security,ddos"
  },
  {
    reference: "BACK-005",
    title: "Métricas y Health Checks",
    description: "Exponer métricas Prometheus en todos los servicios, health checks detallados para SIU/Keycloak/DB, métricas de negocio (inscripciones, usuarios activos).",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 2",
    category: "Monitoring",
    swimlane: "Backend",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "Medium",
    status: "To Do",
    tags: "prometheus,metrics,health"
  },
  {
    reference: "BACK-006",
    title: "Optimización de Queries",
    description: "Análisis de queries lentas en logs, agregar índices faltantes en PostgreSQL, optimizar consultas del sistema de equivalencias, análisis de N+1 queries.",
    assignee: "backend-team",
    creator: "architect",
    color: "Green",
    column: "Sprint 2",
    category: "Performance",
    swimlane: "Backend",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-08-14",
    dueDate: "2025-08-21",
    priority: "Medium",
    status: "To Do",
    tags: "sql,performance,optimization"
  },
  {
    reference: "FRONT-001",
    title: "Seguridad en Cliente",
    description: "Implementar Content Security Policy (CSP), sanitización de inputs, validación client-side robusta, protección XSS/CSRF en formularios.",
    assignee: "frontend-team",
    creator: "architect",
    color: "Orange",
    column: "Sprint 1",
    category: "Security",
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "High",
    status: "To Do",
    tags: "security,csp,xss,csrf"
  },
  {
    reference: "FRONT-002",
    title: "Manejo Global de Errores",
    description: "Implementar interceptores globales HTTP, retry policies para APIs, manejo elegante de errores de red, fallbacks para funcionalidad offline.",
    assignee: "frontend-team",
    creator: "architect",
    color: "Orange",
    column: "Sprint 1",
    category: "Reliability",
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "Medium",
    status: "To Do",
    tags: "error-handling,interceptors,retry"
  },
  {
    reference: "FRONT-003",
    title: "Optimización Performance",
    description: "Implementar lazy loading de componentes, compresión de assets, tree shaking, code splitting por rutas, optimización de bundle size.",
    assignee: "frontend-team",
    creator: "architect",
    color: "Orange",
    column: "Sprint 1",
    category: "Performance",
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "Medium",
    status: "To Do",
    tags: "performance,lazy-loading,optimization"
  },
  {
    reference: "FRONT-004",
    title: "PWA y Offline Support",
    description: "Implementar service workers, estrategias de cache para funcionalidad offline, notificaciones push, manifest para instalación como app nativa.",
    assignee: "frontend-team",
    creator: "architect",
    color: "Orange",
    column: "Sprint 2",
    category: "Features",
    swimlane: "Frontend",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-21",
    priority: "Low",
    status: "To Do",
    tags: "pwa,offline,service-worker"
  },
  {
    reference: "FRONT-005",
    title: "Monitoreo Frontend",
    description: "Integración con Sentry para error tracking, analytics de performance (Core Web Vitals), user session recording, métricas de usabilidad.",
    assignee: "frontend-team",
    creator: "architect",
    color: "Orange",
    column: "Sprint 2",
    category: "Monitoring",
    swimlane: "Frontend",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "Medium",
    status: "To Do",
    tags: "sentry,analytics,monitoring"
  },
  {
    reference: "TEST-001",
    title: "Suite Pruebas de Carga",
    description: "Crear scripts K6/JMeter para pruebas de carga, escenarios de inscripción masiva (5000 usuarios), pruebas de stress en endpoints críticos.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 1",
    category: "Testing",
    swimlane: "QA",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "Critical",
    status: "To Do",
    tags: "load-testing,k6,jmeter,performance"
  },
  {
    reference: "TEST-002",
    title: "Pruebas de Seguridad",
    description: "Scanning automático con OWASP ZAP, penetration testing básico de APIs, validación de autenticación/autorización, pruebas de inyección SQL.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 1",
    category: "Security",
    swimlane: "QA",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "Critical",
    status: "To Do",
    tags: "security,owasp,penetration,testing"
  },
  {
    reference: "TEST-003",
    title: "Pruebas Integración E2E",
    description: "Automatización con Cypress de flujos críticos completos, pruebas de inscripciones con equivalencias, validación de integración SIU-Keycloak.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 1",
    category: "Testing",
    swimlane: "QA",
    complexity: "High",
    timeEstimated: "32h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-07",
    priority: "High",
    status: "To Do",
    tags: "e2e,cypress,integration,automation"
  },
  {
    reference: "TEST-004",
    title: "Chaos Engineering",
    description: "Implementar pruebas de chaos con herramientas como Chaos Monkey, simulación de fallos de red/BD, pruebas de recuperación automática.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 2",
    category: "Reliability",
    swimlane: "QA",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "Medium",
    status: "To Do",
    tags: "chaos,reliability,fault-tolerance"
  },
  {
    reference: "TEST-005",
    title: "Validación de Performance",
    description: "Validación de SLAs definidos (P95 < 500ms), detección automática de cuellos de botella, benchmarking contra versiones anteriores.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 2",
    category: "Performance",
    swimlane: "QA",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-21",
    priority: "High",
    status: "To Do",
    tags: "performance,sla,benchmarking"
  },
  {
    reference: "TEST-006",
    title: "Documentación de Testing",
    description: "Creación de casos de prueba detallados, reportes de calidad automatizados, documentación de procedimientos de testing, matriz de trazabilidad.",
    assignee: "qa-team",
    creator: "architect",
    color: "Red",
    column: "Sprint 2",
    category: "Documentation",
    swimlane: "QA",
    complexity: "Low",
    timeEstimated: "8h",
    timeSpent: "0h",
    startDate: "2025-08-14",
    dueDate: "2025-08-21",
    priority: "Low",
    status: "To Do",
    tags: "documentation,test-cases,reports"
  },
  {
    reference: "ARCH-001",
    title: "Revisión Arquitectura de Seguridad",
    description: "Revisión completa de la arquitectura de seguridad, validación de principios zero-trust, evaluación de superficie de ataque, documentación de amenazas.",
    assignee: "architect",
    creator: "cto",
    color: "Purple",
    column: "Sprint 1",
    category: "Architecture",
    swimlane: "Architecture",
    complexity: "High",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-07-24",
    dueDate: "2025-08-02",
    priority: "Critical",
    status: "To Do",
    tags: "architecture,security,review"
  },
  {
    reference: "ARCH-002",
    title: "Plan de Escalabilidad",
    description: "Definición de estrategias de escalabilidad horizontal/vertical, análisis de capacidad, planificación de recursos para crecimiento, documentación técnica.",
    assignee: "architect",
    creator: "cto",
    color: "Purple",
    column: "Sprint 2",
    category: "Architecture",
    swimlane: "Architecture",
    complexity: "High",
    timeEstimated: "24h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-21",
    priority: "High",
    status: "To Do",
    tags: "scalability,capacity,planning"
  },
  {
    reference: "ARCH-003",
    title: "Definición de SLAs/SLIs",
    description: "Definición formal de Service Level Agreements, Service Level Indicators, Error Budgets, métricas de disponibilidad y procedimientos de escalación.",
    assignee: "architect",
    creator: "cto",
    color: "Purple",
    column: "Sprint 2",
    category: "Governance",
    swimlane: "Architecture",
    complexity: "Medium",
    timeEstimated: "16h",
    timeSpent: "0h",
    startDate: "2025-08-07",
    dueDate: "2025-08-14",
    priority: "High",
    status: "To Do",
    tags: "sla,sli,governance,metrics"
  }
];

// Map priority to numeric values for Kanboard
const priorityMap = {
  'Critical': 3,
  'High': 2,
  'Medium': 1,
  'Low': 0
};

// Color mapping
const colorMap = {
  'Blue': 'blue',
  'Green': 'green',
  'Orange': 'orange',
  'Red': 'red',
  'Purple': 'purple'
};

async function uploadTasks() {
  try {
    console.log('🚀 Iniciando subida de tareas a UGR.conecta...');
    
    // First, get or create the project
    const projects = await client.getAllProjects();
    let project = projects.find(p => p.name === 'UGR.conecta');
    
    if (!project) {
      console.log('📦 Creando proyecto UGR.conecta...');
      const projectId = await client.createProject('UGR.conecta', 'Proyecto de desarrollo UGR.conecta - Sistema de inscripciones universitarias');
      project = await client.getProject(projectId);
      console.log(`✅ Proyecto creado con ID: ${projectId}`);
    } else {
      console.log(`📦 Usando proyecto existente: ${project.name} (ID: ${project.id})`);
    }

    // Get project columns to map Sprint columns
    const columns = await client.getColumns(parseInt(project.id));
    const columnMap = {};
    columns.forEach(col => {
      columnMap[col.title] = col.id;
    });

    // Create Sprint columns if they don't exist
    if (!columnMap['Sprint 1']) {
      const columnId = await client.addColumn(parseInt(project.id), 'Sprint 1', 0, 'Tareas del primer sprint');
      columnMap['Sprint 1'] = columnId;
      console.log('✅ Columna Sprint 1 creada');
    }
    
    if (!columnMap['Sprint 2']) {
      const columnId = await client.addColumn(parseInt(project.id), 'Sprint 2', 0, 'Tareas del segundo sprint');
      columnMap['Sprint 2'] = columnId;
      console.log('✅ Columna Sprint 2 creada');
    }

    // Get swimlanes
    const swimlanes = await client.getAllSwimlanes(parseInt(project.id));
    const swimlaneMap = {};
    swimlanes.forEach(sl => {
      swimlaneMap[sl.name] = sl.id;
    });

    // Create swimlanes for each team if they don't exist
    const teams = ['DevOps', 'Backend', 'Frontend', 'QA', 'Architecture'];
    for (const team of teams) {
      if (!swimlaneMap[team]) {
        const swimlaneId = await client.addSwimlane(parseInt(project.id), team, `Swimlane para equipo ${team}`);
        swimlaneMap[team] = swimlaneId;
        console.log(`✅ Swimlane ${team} creado`);
      }
    }

    console.log('📋 Subiendo tareas...');
    let successCount = 0;
    let errorCount = 0;

    for (const task of tasks) {
      try {
        const taskOptions = {
          description: task.description,
          priority: priorityMap[task.priority] || 1,
          color_id: colorMap[task.color] || 'blue',
          column_id: columnMap[task.column] || columnMap['Sprint 1'],
          swimlane_id: swimlaneMap[task.swimlane] || 0,
          due_date: task.dueDate,
          reference: task.reference
        };

        const taskId = await client.createTask(parseInt(project.id), task.title, taskOptions);
        console.log(`✅ Tarea creada: ${task.reference} - ${task.title} (ID: ${taskId})`);
        successCount++;
        
        // Small delay to avoid overwhelming the API
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error(`❌ Error creando tarea ${task.reference}: ${error.message}`);
        errorCount++;
      }
    }

    console.log('\n📊 Resumen de subida:');
    console.log(`✅ Tareas creadas exitosamente: ${successCount}`);
    console.log(`❌ Tareas con errores: ${errorCount}`);
    console.log(`📦 Proyecto: ${project.name} (ID: ${project.id})`);
    
    if (successCount > 0) {
      console.log('\n🎉 ¡Subida completada! Las tareas están disponibles en tu Kanboard.');
    }

  } catch (error) {
    console.error('💥 Error durante la subida:', error.message);
    process.exit(1);
  }
}

// Ejecutar el script
uploadTasks();