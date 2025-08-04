#!/usr/bin/env node

import fetch from 'node-fetch';

const KANBOARD_URL = process.env.KANBOARD_URL;
const API_KEY = process.env.KANBOARD_API_KEY;

async function testAuthMethods() {
  console.log('🔍 Probando diferentes métodos de autenticación...\n');

  const testRequest = {
    jsonrpc: '2.0',
    method: 'getAllProjects',
    id: 1
  };

  // Method 1: Basic Auth with jsonrpc user
  console.log('1️⃣ Probando Basic Auth con usuario jsonrpc...');
  try {
    const authString = Buffer.from(`jsonrpc:${API_KEY}`).toString('base64');
    const response = await fetch(`${KANBOARD_URL}/jsonrpc.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authString}`
      },
      body: JSON.stringify(testRequest)
    });
    
    const result = await response.text();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response: ${result}\n`);
  } catch (error) {
    console.log(`   Error: ${error.message}\n`);
  }

  // Method 2: Token in params
  console.log('2️⃣ Probando token en parámetros...');
  try {
    const requestWithToken = {
      ...testRequest,
      params: { token: API_KEY }
    };
    
    const response = await fetch(`${KANBOARD_URL}/jsonrpc.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestWithToken)
    });
    
    const result = await response.text();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response: ${result}\n`);
  } catch (error) {
    console.log(`   Error: ${error.message}\n`);
  }

  // Method 3: Custom header
  console.log('3️⃣ Probando header personalizado...');
  try {
    const response = await fetch(`${KANBOARD_URL}/jsonrpc.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Token': API_KEY
      },
      body: JSON.stringify(testRequest)
    });
    
    const result = await response.text();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response: ${result}\n`);
  } catch (error) {
    console.log(`   Error: ${error.message}\n`);
  }

  // Method 4: Bearer token
  console.log('4️⃣ Probando Bearer token...');
  try {
    const response = await fetch(`${KANBOARD_URL}/jsonrpc.php`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_KEY}`
      },
      body: JSON.stringify(testRequest)
    });
    
    const result = await response.text();
    console.log(`   Status: ${response.status}`);
    console.log(`   Response: ${result}\n`);
  } catch (error) {
    console.log(`   Error: ${error.message}\n`);
  }

  // Method 5: Check if API endpoint exists
  console.log('5️⃣ Verificando disponibilidad del endpoint...');
  try {
    const response = await fetch(`${KANBOARD_URL}/jsonrpc.php`, {
      method: 'GET'
    });
    
    console.log(`   Status: ${response.status}`);
    console.log(`   Headers: ${JSON.stringify(Object.fromEntries(response.headers), null, 2)}\n`);
  } catch (error) {
    console.log(`   Error: ${error.message}\n`);
  }

  // Check web interface
  console.log('6️⃣ Verificando interfaz web...');
  try {
    const response = await fetch(`${KANBOARD_URL}/`, {
      method: 'GET'
    });
    
    console.log(`   Status: ${response.status}`);
    console.log(`   Content-Type: ${response.headers.get('content-type')}`);
    
    if (response.ok) {
      console.log('   ✅ Interfaz web accesible');
    }
  } catch (error) {
    console.log(`   Error: ${error.message}`);
  }

  console.log('\n💡 Recomendaciones:');
  console.log('1. Verifica que tu API key sea correcta desde la interfaz web de Kanboard');
  console.log('2. Ve a Settings → API y copia el token exacto');
  console.log('3. Asegúrate de que la API esté habilitada en Kanboard');
  console.log('4. Comprueba que no haya restricciones de IP');
}

testAuthMethods();