#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY
});

async function getTaskDetails() {
  try {
    console.log('🔍 Obteniendo detalles completos de la tarea de alexv...\n');
    
    // Get detailed task information
    const taskId = 25;
    const task = await client.getTask(taskId);
    console.log('📋 DETALLES COMPLETOS DE LA TAREA:');
    console.log('='.repeat(50));
    console.log(JSON.stringify(task, null, 2));
    
    // Get project details
    console.log('\n📦 DETALLES DEL PROYECTO:');
    console.log('='.repeat(30));
    const project = await client.getProject(1);
    console.log(JSON.stringify(project, null, 2));
    
    // Get column information
    console.log('\n🏛️ INFORMACIÓN DE COLUMNAS:');
    console.log('='.repeat(30));
    const columns = await client.getColumns(1);
    console.log(JSON.stringify(columns, null, 2));
    
    // Get board layout
    console.log('\n📋 LAYOUT DEL TABLERO:');
    console.log('='.repeat(25));
    const board = await client.getBoard(1);
    console.log(JSON.stringify(board, null, 2));
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error.stack);
  }
}

getTaskDetails();