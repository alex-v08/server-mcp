#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import * as dotenv from 'dotenv';
import { academicTools } from './tools/academic-tools.js';
import { academicResources } from './resources/academic-resources.js';
import { academicPrompts } from './prompts/academic-prompts.js';
import { logger } from './utils/logger.js';

// Load environment variables
dotenv.config();

const server = new Server(
  {
    name: 'academic-mcp-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  const tools = academicTools.map(tool => ({
    name: tool.name,
    description: tool.description,
    inputSchema: tool.inputSchema,
  }));

  logger.info(`Listed ${tools.length} academic tools`);
  return { tools };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request: any) => {
  const { name, arguments: args } = request.params;
  
  logger.info(`Executing tool: ${name}`, { args });

  const tool = academicTools.find(t => t.name === name);
  if (!tool) {
    logger.error(`Tool not found: ${name}`);
    throw new Error(`Unknown tool: ${name}`);
  }

  try {
    const result = await tool.handler(args || {});
    
    logger.info(`Tool ${name} executed successfully`);
    return {
      content: [
        {
          type: 'text',
          text: typeof result === 'string' ? result : JSON.stringify(result, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Tool ${name} failed:`, { error: errorMessage, args });
    
    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// List available resources
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const resources = academicResources.map(resource => ({
    uri: resource.uri,
    name: resource.name,
    description: resource.description,
    mimeType: resource.mimeType,
  }));

  logger.info(`Listed ${resources.length} academic resources`);
  return { resources };
});

// Handle resource reads
server.setRequestHandler(ReadResourceRequestSchema, async (request: any) => {
  const { uri } = request.params;
  
  logger.info(`Reading resource: ${uri}`);

  const resource = academicResources.find(r => r.uri === uri);
  if (!resource) {
    logger.error(`Resource not found: ${uri}`);
    throw new Error(`Unknown resource: ${uri}`);
  }

  try {
    const content = await resource.handler();
    
    logger.info(`Resource ${uri} read successfully`);
    return {
      contents: [
        {
          uri,
          mimeType: resource.mimeType,
          text: typeof content === 'string' ? content : JSON.stringify(content, null, 2),
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Resource ${uri} failed:`, { error: errorMessage });
    
    throw new Error(`Error reading resource ${uri}: ${errorMessage}`);
  }
});

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  const prompts = academicPrompts.map(prompt => ({
    name: prompt.name,
    description: prompt.description,
    arguments: prompt.arguments,
  }));

  logger.info(`Listed ${prompts.length} academic prompts`);
  return { prompts };
});

// Handle prompt requests
server.setRequestHandler(GetPromptRequestSchema, async (request: any) => {
  const { name, arguments: args } = request.params;
  
  logger.info(`Getting prompt: ${name}`, { args });

  const prompt = academicPrompts.find(p => p.name === name);
  if (!prompt) {
    logger.error(`Prompt not found: ${name}`);
    throw new Error(`Unknown prompt: ${name}`);
  }

  try {
    const result = await prompt.handler(args || {});
    
    logger.info(`Prompt ${name} generated successfully`);
    return {
      description: prompt.description,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: result,
          },
        },
      ],
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    logger.error(`Prompt ${name} failed:`, { error: errorMessage, args });
    
    throw new Error(`Error generating prompt ${name}: ${errorMessage}`);
  }
});

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  
  logger.info('Starting Academic MCP Server...');
  
  await server.connect(transport);
  
  logger.info('Academic MCP Server running on stdio');
}

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  logger.info('Shutting down Academic MCP Server...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Shutting down Academic MCP Server...');
  process.exit(0);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  main().catch((error) => {
    logger.error('Failed to start server:', error);
    process.exit(1);
  });
}