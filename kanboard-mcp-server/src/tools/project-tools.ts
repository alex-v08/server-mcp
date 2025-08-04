import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { KanboardClient } from '../utils/kanboard-client.js';

const CreateProjectSchema = z.object({
  name: z.string().describe('Project name'),
  description: z.string().optional().describe('Project description')
});

const GetProjectSchema = z.object({
  project_id: z.number().describe('Project ID')
});

const UpdateProjectSchema = z.object({
  project_id: z.number().describe('Project ID'),
  name: z.string().optional().describe('New project name'),
  description: z.string().optional().describe('New project description')
});

const RemoveProjectSchema = z.object({
  project_id: z.number().describe('Project ID to remove')
});

export const projectTools: Tool[] = [
  {
    name: 'kanboard_get_all_projects',
    description: 'Get all projects from Kanboard',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },
  {
    name: 'kanboard_get_project',
    description: 'Get a specific project by ID',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        }
      },
      required: ['project_id']
    }
  },
  {
    name: 'kanboard_create_project',
    description: 'Create a new project',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Project name'
        },
        description: {
          type: 'string',
          description: 'Project description'
        }
      },
      required: ['name']
    }
  },
  {
    name: 'kanboard_update_project',
    description: 'Update an existing project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        name: {
          type: 'string',
          description: 'New project name'
        },
        description: {
          type: 'string',
          description: 'New project description'
        }
      },
      required: ['project_id']
    }
  },
  {
    name: 'kanboard_remove_project',
    description: 'Remove a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID to remove'
        }
      },
      required: ['project_id']
    }
  }
];

export async function handleProjectTool(
  name: string,
  args: any,
  client: KanboardClient
): Promise<any> {
  try {
    switch (name) {
      case 'kanboard_get_all_projects': {
        const projects = await client.getAllProjects();
        return {
          content: [
            {
              type: 'text',
              text: `Found ${Array.isArray(projects) ? projects.length : 0} projects:\n${JSON.stringify(projects, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_project': {
        const parsed = GetProjectSchema.parse(args);
        const project = await client.getProject(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Project details:\n${JSON.stringify(project, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_create_project': {
        const parsed = CreateProjectSchema.parse(args);
        const projectId = await client.createProject(parsed.name, parsed.description);
        return {
          content: [
            {
              type: 'text',
              text: `Project created successfully with ID: ${projectId}`
            }
          ]
        };
      }

      case 'kanboard_update_project': {
        const parsed = UpdateProjectSchema.parse(args);
        const result = await client.updateProject(
          parsed.project_id,
          parsed.name,
          parsed.description
        );
        return {
          content: [
            {
              type: 'text',
              text: `Project updated: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_remove_project': {
        const parsed = RemoveProjectSchema.parse(args);
        const result = await client.removeProject(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Project removed: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown project tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }
      ],
      isError: true
    };
  }
}