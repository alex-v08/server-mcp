#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY
});

// Simplified task data for quick upload
const criticalTasks = [
  {
    title: 'DEV-001: Migración de Secretos a Vault',
    description: 'Eliminar TODAS las credenciales hardcodeadas del repositorio y migrar a AWS Secrets Manager o HashiCorp Vault. Incluye rotación automática de secretos y configuración de políticas de acceso.',
    priority: 3, // Critical
    due_date: '2025-08-02'
  },
  {
    title: 'BACK-001: Refactoring de Seguridad',
    description: 'Eliminar credenciales hardcodeadas del código Java, implementar inyección segura de configuración via environment variables, revisar patrones de seguridad en controllers.',
    priority: 3, // Critical
    due_date: '2025-08-02'
  },
  {
    title: 'TEST-001: Suite Pruebas de Carga',
    description: 'Crear scripts K6/JMeter para pruebas de carga, escenarios de inscripción masiva (5000 usuarios), pruebas de stress en endpoints críticos.',
    priority: 3, // Critical
    due_date: '2025-08-07'
  },
  {
    title: 'TEST-002: Pruebas de Seguridad',
    description: 'Scanning automático con OWASP ZAP, penetration testing básico de APIs, validación de autenticación/autorización, pruebas de inyección SQL.',
    priority: 3, // Critical
    due_date: '2025-08-02'
  },
  {
    title: 'ARCH-001: Revisión Arquitectura de Seguridad',
    description: 'Revisión completa de la arquitectura de seguridad, validación de principios zero-trust, evaluación de superficie de ataque, documentación de amenazas.',
    priority: 3, // Critical
    due_date: '2025-08-02'
  }
];

async function waitForServer() {
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    try {
      console.log(`🔍 Intento ${attempts + 1}/${maxAttempts} - Verificando servidor...`);
      
      // Test connection
      const projects = await client.getAllProjects();
      console.log('✅ ¡Servidor disponible!');
      return true;
      
    } catch (error) {
      attempts++;
      console.log(`❌ Servidor no disponible: ${error.message}`);
      
      if (attempts < maxAttempts) {
        console.log('⏳ Esperando 30 segundos antes del siguiente intento...\n');
        await new Promise(resolve => setTimeout(resolve, 30000));
      }
    }
  }
  
  return false;
}

async function uploadCriticalTasks() {
  try {
    console.log('🚀 Esperando a que el servidor Kanboard esté disponible...\n');
    
    const serverAvailable = await waitForServer();
    
    if (!serverAvailable) {
      console.error('💥 No se pudo conectar al servidor después de varios intentos');
      process.exit(1);
    }

    console.log('\n📦 Obteniendo información del proyecto...');
    
    // Get or create project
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

    // Get columns - use first available column for now
    const columns = await client.getColumns(projectId);
    const firstColumnId = columns[0]?.id || 1;

    console.log('\n🔥 Subiendo tareas críticas...');
    let successCount = 0;

    for (const task of criticalTasks) {
      try {
        const taskOptions = {
          description: task.description,
          priority: task.priority,
          column_id: parseInt(firstColumnId),
          due_date: task.due_date
        };

        const taskId = await client.createTask(projectId, task.title, taskOptions);
        console.log(`✅ ${task.title}`);
        successCount++;
        
        // Small delay
        await new Promise(resolve => setTimeout(resolve, 500));
        
      } catch (error) {
        console.error(`❌ Error: ${task.title} - ${error.message}`);
      }
    }

    console.log(`\n🎉 ¡Subida completada! ${successCount}/${criticalTasks.length} tareas críticas creadas`);
    console.log(`🔗 Accede a tu Kanboard para ver las tareas: ${process.env.KANBOARD_URL}`);

  } catch (error) {
    console.error('💥 Error durante el proceso:', error.message);
    process.exit(1);
  }
}

console.log('🎯 Script de subida automática de tareas críticas UGR.conecta');
console.log(`📡 Servidor: ${process.env.KANBOARD_URL}`);
console.log(`🔑 API Key configurado: ${process.env.KANBOARD_API_KEY ? process.env.KANBOARD_API_KEY.substring(0, 10) + '...' : 'Not configured'}\n`);

uploadCriticalTasks();