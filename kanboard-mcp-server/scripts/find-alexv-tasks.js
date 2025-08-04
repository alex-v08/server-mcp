#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY
});

async function findAlexvTasks() {
  try {
    console.log('🔍 Buscando todas las tareas asignadas a alexv...\n');
    
    // Step 1: Get all users to find alexv's user ID
    console.log('👥 Obteniendo lista de usuarios...');
    const users = await client.getAllUsers();
    console.log(`Usuarios encontrados: ${users.length}`);
    
    // Find alexv's user ID
    let alexvUserId = null;
    let alexvUser = null;
    
    users.forEach(user => {
      console.log(`  - ${user.username || user.name || 'Sin nombre'} (ID: ${user.id})`);
      if (user.username === 'alexv' || user.name === 'alexv') {
        alexvUserId = user.id;
        alexvUser = user;
      }
    });
    
    if (!alexvUserId) {
      console.log('\n❌ Usuario "alexv" no encontrado en el sistema');
      console.log('Usuarios disponibles:', users.map(u => u.username || u.name).join(', '));
      return;
    }
    
    console.log(`\n✅ Usuario alexv encontrado: ID ${alexvUserId}`);
    console.log(`📋 Información del usuario:`, JSON.stringify(alexvUser, null, 2));
    
    // Step 2: Get all projects
    console.log('\n📦 Obteniendo todos los proyectos...');
    const projects = await client.getAllProjects();
    console.log(`Proyectos encontrados: ${projects.length}`);
    
    let allAlexvTasks = [];
    
    // Step 3: For each project, get all tasks and filter by alexv's user ID
    for (const project of projects) {
      console.log(`\n🔍 Revisando proyecto: ${project.name} (ID: ${project.id})`);
      
      try {
        const tasks = await client.getAllTasks(project.id);
        console.log(`  📋 Tareas en el proyecto: ${Array.isArray(tasks) ? tasks.length : 0}`);
        
        if (Array.isArray(tasks)) {
          const alexvTasks = tasks.filter(task => {
            return task.owner_id == alexvUserId || task.creator_id == alexvUserId;
          });
          
          if (alexvTasks.length > 0) {
            console.log(`  ✅ Tareas de alexv encontradas: ${alexvTasks.length}`);
            alexvTasks.forEach(task => {
              task.project_name = project.name;
              allAlexvTasks.push(task);
            });
          } else {
            console.log(`  ⚪ No hay tareas de alexv en este proyecto`);
          }
        }
      } catch (error) {
        console.log(`  ❌ Error al obtener tareas del proyecto ${project.name}: ${error.message}`);
      }
    }
    
    // Step 4: Present all alexv's tasks in a readable format
    console.log('\n' + '='.repeat(60));
    console.log(`📊 RESUMEN: Tareas de alexv encontradas: ${allAlexvTasks.length}`);
    console.log('='.repeat(60));
    
    if (allAlexvTasks.length === 0) {
      console.log('❌ No se encontraron tareas asignadas a alexv');
    } else {
      allAlexvTasks.forEach((task, index) => {
        console.log(`\n📋 Tarea ${index + 1}:`);
        console.log(`  🏷️  Título: ${task.title}`);
        console.log(`  📦 Proyecto: ${task.project_name}`);
        console.log(`  🆔 ID: ${task.id}`);
        console.log(`  👤 Propietario ID: ${task.owner_id}`);
        console.log(`  👤 Creador ID: ${task.creator_id}`);
        console.log(`  📅 Fecha creación: ${task.date_creation ? new Date(task.date_creation * 1000).toLocaleString() : 'N/A'}`);
        console.log(`  📅 Fecha modificación: ${task.date_modification ? new Date(task.date_modification * 1000).toLocaleString() : 'N/A'}`);
        console.log(`  📅 Fecha vencimiento: ${task.date_due ? new Date(task.date_due * 1000).toLocaleString() : 'Sin fecha límite'}`);
        console.log(`  🎯 Estado: ${task.is_active == 1 ? 'Activa' : 'Cerrada'}`);
        console.log(`  🏛️ Columna ID: ${task.column_id}`);
        console.log(`  🏊 Swimlane ID: ${task.swimlane_id}`);
        console.log(`  ⭐ Prioridad: ${task.priority || 'Normal'}`);
        console.log(`  🎨 Color: ${task.color_id || 'Default'}`);
        if (task.description) {
          console.log(`  📝 Descripción: ${task.description.substring(0, 100)}${task.description.length > 100 ? '...' : ''}`);
        }
      });
      
      // Summary by project
      const tasksByProject = {};
      allAlexvTasks.forEach(task => {
        if (!tasksByProject[task.project_name]) {
          tasksByProject[task.project_name] = [];
        }
        tasksByProject[task.project_name].push(task);
      });
      
      console.log('\n' + '='.repeat(40));
      console.log('📊 RESUMEN POR PROYECTO:');
      console.log('='.repeat(40));
      Object.entries(tasksByProject).forEach(([projectName, tasks]) => {
        console.log(`📦 ${projectName}: ${tasks.length} tareas`);
      });
    }
    
  } catch (error) {
    console.error('❌ Error general:', error.message);
    console.error(error.stack);
  }
}

findAlexvTasks();