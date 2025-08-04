#!/usr/bin/env node

import { KanboardClient } from '../dist/utils/kanboard-client.js';
import { config } from 'dotenv';

config();

const client = new KanboardClient({
  url: process.env.KANBOARD_URL,
  apiKey: process.env.KANBOARD_API_KEY
});

async function testConnection() {
  try {
    console.log('🔍 Probando conexión a Kanboard...');
    console.log(`📡 URL: ${client.config.url}`);
    console.log(`🔑 API Key: ${client.config.apiKey.substring(0, 10)}...`);
    
    // Test basic connection
    const projects = await client.getAllProjects();
    console.log('✅ Conexión exitosa!');
    console.log(`📦 Proyectos encontrados: ${projects.length}`);
    
    if (projects.length > 0) {
      console.log('\n📋 Proyectos existentes:');
      projects.forEach(project => {
        console.log(`  - ${project.name} (ID: ${project.id})`);
      });
    }
    
    // Test user info
    try {
      const userInfo = await client.getMe();
      console.log(`\n👤 Usuario conectado: ${userInfo.username || userInfo.name || 'API User'}`);
    } catch (error) {
      console.log('\n👤 Conectado via API Key (usuario jsonrpc)');
    }
    
    console.log('\n🎉 Todo listo para subir las tareas!');
    
  } catch (error) {
    console.error('❌ Error de conexión:', error.message);
    console.error('\n💡 Posibles soluciones:');
    console.error('  1. Verifica que la URL de Kanboard sea correcta');
    console.error('  2. Asegúrate de que tu API Key sea válida');
    console.error('  3. Comprueba que Kanboard esté ejecutándose');
    console.error('  4. Verifica la conectividad de red');
    process.exit(1);
  }
}

testConnection();