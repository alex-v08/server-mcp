import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { KanboardClient } from '../utils/kanboard-client.js';

const ProjectIdSchema = z.object({
  project_id: z.number().describe('Project ID')
});

const ColumnIdSchema = z.object({
  column_id: z.number().describe('Column ID')
});

const AddColumnSchema = z.object({
  project_id: z.number().describe('Project ID'),
  title: z.string().describe('Column title'),
  task_limit: z.number().optional().describe('Task limit for column'),
  description: z.string().optional().describe('Column description')
});

const UpdateColumnSchema = z.object({
  column_id: z.number().describe('Column ID'),
  title: z.string().describe('Column title'),
  task_limit: z.number().optional().describe('Task limit for column'),
  description: z.string().optional().describe('Column description')
});

const SwimlaneIdSchema = z.object({
  swimlane_id: z.number().describe('Swimlane ID')
});

const AddSwimlaneSchema = z.object({
  project_id: z.number().describe('Project ID'),
  name: z.string().describe('Swimlane name'),
  description: z.string().optional().describe('Swimlane description')
});

const UpdateSwimlaneSchema = z.object({
  swimlane_id: z.number().describe('Swimlane ID'),
  name: z.string().describe('Swimlane name'),
  description: z.string().optional().describe('Swimlane description')
});

export const boardTools: Tool[] = [
  {
    name: 'kanboard_get_board',
    description: 'Get board structure for a project',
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
    name: 'kanboard_get_columns',
    description: 'Get all columns for a project',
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
    name: 'kanboard_get_column',
    description: 'Get a specific column by ID',
    inputSchema: {
      type: 'object',
      properties: {
        column_id: {
          type: 'number',
          description: 'Column ID'
        }
      },
      required: ['column_id']
    }
  },
  {
    name: 'kanboard_add_column',
    description: 'Add a new column to a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        title: {
          type: 'string',
          description: 'Column title'
        },
        task_limit: {
          type: 'number',
          description: 'Task limit for column'
        },
        description: {
          type: 'string',
          description: 'Column description'
        }
      },
      required: ['project_id', 'title']
    }
  },
  {
    name: 'kanboard_update_column',
    description: 'Update an existing column',
    inputSchema: {
      type: 'object',
      properties: {
        column_id: {
          type: 'number',
          description: 'Column ID'
        },
        title: {
          type: 'string',
          description: 'Column title'
        },
        task_limit: {
          type: 'number',
          description: 'Task limit for column'
        },
        description: {
          type: 'string',
          description: 'Column description'
        }
      },
      required: ['column_id', 'title']
    }
  },
  {
    name: 'kanboard_remove_column',
    description: 'Remove a column from a project',
    inputSchema: {
      type: 'object',
      properties: {
        column_id: {
          type: 'number',
          description: 'Column ID'
        }
      },
      required: ['column_id']
    }
  },
  {
    name: 'kanboard_get_active_swimlanes',
    description: 'Get active swimlanes for a project',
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
    name: 'kanboard_get_all_swimlanes',
    description: 'Get all swimlanes for a project',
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
    name: 'kanboard_get_swimlane',
    description: 'Get a specific swimlane by ID',
    inputSchema: {
      type: 'object',
      properties: {
        swimlane_id: {
          type: 'number',
          description: 'Swimlane ID'
        }
      },
      required: ['swimlane_id']
    }
  },
  {
    name: 'kanboard_add_swimlane',
    description: 'Add a new swimlane to a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        name: {
          type: 'string',
          description: 'Swimlane name'
        },
        description: {
          type: 'string',
          description: 'Swimlane description'
        }
      },
      required: ['project_id', 'name']
    }
  },
  {
    name: 'kanboard_update_swimlane',
    description: 'Update an existing swimlane',
    inputSchema: {
      type: 'object',
      properties: {
        swimlane_id: {
          type: 'number',
          description: 'Swimlane ID'
        },
        name: {
          type: 'string',
          description: 'Swimlane name'
        },
        description: {
          type: 'string',
          description: 'Swimlane description'
        }
      },
      required: ['swimlane_id', 'name']
    }
  },
  {
    name: 'kanboard_remove_swimlane',
    description: 'Remove a swimlane from a project',
    inputSchema: {
      type: 'object',
      properties: {
        swimlane_id: {
          type: 'number',
          description: 'Swimlane ID'
        }
      },
      required: ['swimlane_id']
    }
  }
];

export async function handleBoardTool(
  name: string,
  args: any,
  client: KanboardClient
): Promise<any> {
  try {
    switch (name) {
      case 'kanboard_get_board': {
        const parsed = ProjectIdSchema.parse(args);
        const board = await client.getBoard(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Board structure:\n${JSON.stringify(board, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_columns': {
        const parsed = ProjectIdSchema.parse(args);
        const columns = await client.getColumns(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Columns:\n${JSON.stringify(columns, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_column': {
        const parsed = ColumnIdSchema.parse(args);
        const column = await client.getColumn(parsed.column_id);
        return {
          content: [
            {
              type: 'text',
              text: `Column details:\n${JSON.stringify(column, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_add_column': {
        const parsed = AddColumnSchema.parse(args);
        const columnId = await client.addColumn(
          parsed.project_id,
          parsed.title,
          parsed.task_limit,
          parsed.description
        );
        return {
          content: [
            {
              type: 'text',
              text: `Column created successfully with ID: ${columnId}`
            }
          ]
        };
      }

      case 'kanboard_update_column': {
        const parsed = UpdateColumnSchema.parse(args);
        const result = await client.updateColumn(
          parsed.column_id,
          parsed.title,
          parsed.task_limit,
          parsed.description
        );
        return {
          content: [
            {
              type: 'text',
              text: `Column updated: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_remove_column': {
        const parsed = ColumnIdSchema.parse(args);
        const result = await client.removeColumn(parsed.column_id);
        return {
          content: [
            {
              type: 'text',
              text: `Column removed: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_get_active_swimlanes': {
        const parsed = ProjectIdSchema.parse(args);
        const swimlanes = await client.getActiveSwimlanes(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Active swimlanes:\n${JSON.stringify(swimlanes, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_all_swimlanes': {
        const parsed = ProjectIdSchema.parse(args);
        const swimlanes = await client.getAllSwimlanes(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `All swimlanes:\n${JSON.stringify(swimlanes, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_swimlane': {
        const parsed = SwimlaneIdSchema.parse(args);
        const swimlane = await client.getSwimlane(parsed.swimlane_id);
        return {
          content: [
            {
              type: 'text',
              text: `Swimlane details:\n${JSON.stringify(swimlane, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_add_swimlane': {
        const parsed = AddSwimlaneSchema.parse(args);
        const swimlaneId = await client.addSwimlane(
          parsed.project_id,
          parsed.name,
          parsed.description
        );
        return {
          content: [
            {
              type: 'text',
              text: `Swimlane created successfully with ID: ${swimlaneId}`
            }
          ]
        };
      }

      case 'kanboard_update_swimlane': {
        const parsed = UpdateSwimlaneSchema.parse(args);
        const result = await client.updateSwimlane(
          parsed.swimlane_id,
          parsed.name,
          parsed.description
        );
        return {
          content: [
            {
              type: 'text',
              text: `Swimlane updated: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_remove_swimlane': {
        const parsed = SwimlaneIdSchema.parse(args);
        const result = await client.removeSwimlane(parsed.swimlane_id);
        return {
          content: [
            {
              type: 'text',
              text: `Swimlane removed: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown board tool: ${name}`);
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