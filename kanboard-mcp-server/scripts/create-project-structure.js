#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL || 'http://localhost',
  apiKey: process.env.KANBOARD_API_KEY
});

async function createProjectStructure() {
  try {
    console.log('🏗️ Creando estructura del proyecto UGR.conecta...');
    
    // 1. Create or get project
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
      console.log(`📦 Proyecto existente: ${project.name} (ID: ${project.id})`);
    }

    const projectId = parseInt(project.id);

    // 2. Setup columns
    const columns = await client.getColumns(projectId);
    const existingColumns = columns.map(c => c.title);
    
    const requiredColumns = [
      { name: 'Backlog', description: 'Tareas pendientes de planificar' },
      { name: 'Sprint 1', description: 'Tareas del primer sprint (Críticas)' },
      { name: 'Sprint 2', description: 'Tareas del segundo sprint (Optimización)' },
      { name: 'En Progreso', description: 'Tareas actualmente en desarrollo' },
      { name: 'Testing', description: 'Tareas en fase de pruebas' },
      { name: 'Done', description: 'Tareas completadas' }
    ];

    for (const column of requiredColumns) {
      if (!existingColumns.includes(column.name)) {
        await client.addColumn(projectId, column.name, 0, column.description);
        console.log(`✅ Columna creada: ${column.name}`);
      } else {
        console.log(`📋 Columna existente: ${column.name}`);
      }
    }

    // 3. Setup swimlanes
    const swimlanes = await client.getAllSwimlanes(projectId);
    const existingSwimlanes = swimlanes.map(s => s.name);
    
    const requiredSwimlanes = [
      { name: 'DevOps', description: 'Infraestructura, CI/CD y deployment' },
      { name: 'Backend', description: 'Desarrollo del servidor y APIs' },
      { name: 'Frontend', description: 'Desarrollo de la interfaz de usuario' },
      { name: 'QA', description: 'Testing y aseguramiento de calidad' },
      { name: 'Architecture', description: 'Diseño arquitectónico y governance' }
    ];

    for (const swimlane of requiredSwimlanes) {
      if (!existingSwimlanes.includes(swimlane.name)) {
        await client.addSwimlane(projectId, swimlane.name, swimlane.description);
        console.log(`✅ Swimlane creado: ${swimlane.name}`);
      } else {
        console.log(`🏊 Swimlane existente: ${swimlane.name}`);
      }
    }

    // 4. Get final board structure
    const board = await client.getBoard(projectId);
    console.log('\n📊 Estructura del tablero creada:');
    console.log(`  - Columnas: ${board.length || 0}`);
    
    const finalSwimlanes = await client.getAllSwimlanes(projectId);
    console.log(`  - Swimlanes: ${finalSwimlanes.length}`);

    console.log('\n🎉 Estructura del proyecto lista para recibir tareas!');
    console.log(`🔗 Proyecto ID: ${projectId}`);
    
    return projectId;

  } catch (error) {
    console.error('❌ Error creando estructura:', error.message);
    process.exit(1);
  }
}

createProjectStructure();