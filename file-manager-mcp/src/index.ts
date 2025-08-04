#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

const SERVER_NAME = 'file-manager-mcp';
const SERVER_VERSION = '1.0.0';

// Herramientas disponibles
const tools = [
  {
    name: 'list_files',
    description: 'Lista archivos en un directorio',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Ruta del directorio'
        }
      },
      required: ['path']
    }
  },
  {
    name: 'read_file',
    description: 'Lee el contenido de un archivo',
    inputSchema: {
      type: 'object',
      properties: {
        path: {
          type: 'string',
          description: 'Ruta del archivo'
        }
      },
      required: ['path']
    }
  }
];

// Crear servidor
const server = new Server(
  {
    name: SERVER_NAME,
    version: SERVER_VERSION,
    description: 'Agente MCP para gesti�n de archivos'
  },
  {
    capabilities: {
      tools: {},
      resources: {}
    }
  }
);

// Manejador de lista de herramientas
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Manejador de ejecuci�n de herramientas
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  
  switch (name) {
    case 'list_files': {
      // Simulaci�n - en producci�n usar�as fs.readdir
      if (!args || typeof args.path !== 'string') {
        throw new Error('Argumento "path" es requerido para list_files');
      }
      return {
        content: [{
          type: 'text',
          text: `Archivos en ${args.path}:\n- archivo1.txt\n- archivo2.js\n- carpeta/`
        }]
      };
    }
    
    case 'read_file': {
      // Simulaci�n - en producci�n usar�as fs.readFile
      if (!args || typeof args.path !== 'string') {
        throw new Error('Argumento "path" es requerido para read_file');
      }
      return {
        content: [{
          type: 'text',
          text: `Contenido de ${args.path}:\n// C�digo de ejemplo\nconsole.log("Hola mundo");`
        }]
      };
    }
    
    default:
      throw new Error(`Herramienta no encontrada: ${name}`);
  }
});

// Recursos disponibles
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [{
      uri: 'file://current-dir',
      name: 'Directorio actual',
      description: 'Informaci�n sobre el directorio de trabajo actual',
      mimeType: 'application/json'
    }]
  };
});

// Leer recursos
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  
  if (uri === 'file://current-dir') {
    return {
      contents: [{
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({
          cwd: process.cwd(),
          platform: process.platform,
          user: process.env.USER
        }, null, 2)
      }]
    };
  }
  
  throw new Error(`Recurso no encontrado: ${uri}`);
});

// Iniciar servidor
async function main() {
  const transport = new StdioServerTransport();
  
  console.error(`=� Iniciando ${SERVER_NAME} v${SERVER_VERSION}`);
  await server.connect(transport);
  console.error(' Servidor MCP iniciado correctamente');
}

// Manejo de errores
server.onerror = (error) => {
  console.error('[Error]', error);
};

process.on('SIGINT', async () => {
  await server.close();
  process.exit(0);
});

// Iniciar
main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});