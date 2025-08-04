import { Tool } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { KanboardClient } from '../utils/kanboard-client.js';

const CreateTaskSchema = z.object({
  project_id: z.number().describe('Project ID'),
  title: z.string().describe('Task title'),
  description: z.string().optional().describe('Task description'),
  owner_id: z.number().optional().describe('Task owner ID'),
  color_id: z.string().optional().describe('Task color ID'),
  column_id: z.number().optional().describe('Column ID'),
  swimlane_id: z.number().optional().describe('Swimlane ID'),
  priority: z.number().optional().describe('Task priority'),
  due_date: z.string().optional().describe('Due date (YYYY-MM-DD)')
});

const GetTaskSchema = z.object({
  task_id: z.number().describe('Task ID')
});

const GetAllTasksSchema = z.object({
  project_id: z.number().describe('Project ID')
});

const UpdateTaskSchema = z.object({
  task_id: z.number().describe('Task ID'),
  title: z.string().optional().describe('New task title'),
  description: z.string().optional().describe('New task description'),
  owner_id: z.number().optional().describe('New task owner ID'),
  color_id: z.string().optional().describe('New task color ID'),
  priority: z.number().optional().describe('New task priority'),
  due_date: z.string().optional().describe('New due date (YYYY-MM-DD)')
});

const MoveTaskSchema = z.object({
  project_id: z.number().describe('Project ID'),
  task_id: z.number().describe('Task ID'),
  column_id: z.number().describe('Target column ID'),
  position: z.number().describe('Position in column'),
  swimlane_id: z.number().optional().describe('Target swimlane ID')
});

const TaskActionSchema = z.object({
  task_id: z.number().describe('Task ID')
});

const SearchTasksSchema = z.object({
  project_id: z.number().describe('Project ID'),
  query: z.string().describe('Search query')
});

export const taskTools: Tool[] = [
  {
    name: 'kanboard_create_task',
    description: 'Create a new task',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        title: {
          type: 'string',
          description: 'Task title'
        },
        description: {
          type: 'string',
          description: 'Task description'
        },
        owner_id: {
          type: 'number',
          description: 'Task owner ID'
        },
        color_id: {
          type: 'string',
          description: 'Task color ID'
        },
        column_id: {
          type: 'number',
          description: 'Column ID'
        },
        swimlane_id: {
          type: 'number',
          description: 'Swimlane ID'
        },
        priority: {
          type: 'number',
          description: 'Task priority'
        },
        due_date: {
          type: 'string',
          description: 'Due date (YYYY-MM-DD)'
        }
      },
      required: ['project_id', 'title']
    }
  },
  {
    name: 'kanboard_get_task',
    description: 'Get a specific task by ID',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'number',
          description: 'Task ID'
        }
      },
      required: ['task_id']
    }
  },
  {
    name: 'kanboard_get_all_tasks',
    description: 'Get all tasks for a project',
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
    name: 'kanboard_update_task',
    description: 'Update an existing task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'number',
          description: 'Task ID'
        },
        title: {
          type: 'string',
          description: 'New task title'
        },
        description: {
          type: 'string',
          description: 'New task description'
        },
        owner_id: {
          type: 'number',
          description: 'New task owner ID'
        },
        color_id: {
          type: 'string',
          description: 'New task color ID'
        },
        priority: {
          type: 'number',
          description: 'New task priority'
        },
        due_date: {
          type: 'string',
          description: 'New due date (YYYY-MM-DD)'
        }
      },
      required: ['task_id']
    }
  },
  {
    name: 'kanboard_move_task',
    description: 'Move a task to a different column or position',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        task_id: {
          type: 'number',
          description: 'Task ID'
        },
        column_id: {
          type: 'number',
          description: 'Target column ID'
        },
        position: {
          type: 'number',
          description: 'Position in column'
        },
        swimlane_id: {
          type: 'number',
          description: 'Target swimlane ID'
        }
      },
      required: ['project_id', 'task_id', 'column_id', 'position']
    }
  },
  {
    name: 'kanboard_open_task',
    description: 'Open a closed task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'number',
          description: 'Task ID'
        }
      },
      required: ['task_id']
    }
  },
  {
    name: 'kanboard_close_task',
    description: 'Close an open task',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'number',
          description: 'Task ID'
        }
      },
      required: ['task_id']
    }
  },
  {
    name: 'kanboard_remove_task',
    description: 'Remove a task permanently',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'number',
          description: 'Task ID'
        }
      },
      required: ['task_id']
    }
  },
  {
    name: 'kanboard_search_tasks',
    description: 'Search tasks in a project',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'number',
          description: 'Project ID'
        },
        query: {
          type: 'string',
          description: 'Search query'
        }
      },
      required: ['project_id', 'query']
    }
  }
];

export async function handleTaskTool(
  name: string,
  args: any,
  client: KanboardClient
): Promise<any> {
  try {
    switch (name) {
      case 'kanboard_create_task': {
        const parsed = CreateTaskSchema.parse(args);
        const { project_id, title, ...options } = parsed;
        const taskId = await client.createTask(project_id, title, options);
        return {
          content: [
            {
              type: 'text',
              text: `Task created successfully with ID: ${taskId}`
            }
          ]
        };
      }

      case 'kanboard_get_task': {
        const parsed = GetTaskSchema.parse(args);
        const task = await client.getTask(parsed.task_id);
        return {
          content: [
            {
              type: 'text',
              text: `Task details:\n${JSON.stringify(task, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_get_all_tasks': {
        const parsed = GetAllTasksSchema.parse(args);
        const tasks = await client.getAllTasks(parsed.project_id);
        return {
          content: [
            {
              type: 'text',
              text: `Found ${Array.isArray(tasks) ? tasks.length : 0} tasks:\n${JSON.stringify(tasks, null, 2)}`
            }
          ]
        };
      }

      case 'kanboard_update_task': {
        const parsed = UpdateTaskSchema.parse(args);
        const { task_id, ...updates } = parsed;
        const result = await client.updateTask(task_id, updates);
        return {
          content: [
            {
              type: 'text',
              text: `Task updated: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_move_task': {
        const parsed = MoveTaskSchema.parse(args);
        const result = await client.moveTaskPosition(
          parsed.project_id,
          parsed.task_id,
          parsed.column_id,
          parsed.position,
          parsed.swimlane_id
        );
        return {
          content: [
            {
              type: 'text',
              text: `Task moved: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_open_task': {
        const parsed = TaskActionSchema.parse(args);
        const result = await client.openTask(parsed.task_id);
        return {
          content: [
            {
              type: 'text',
              text: `Task opened: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_close_task': {
        const parsed = TaskActionSchema.parse(args);
        const result = await client.closeTask(parsed.task_id);
        return {
          content: [
            {
              type: 'text',
              text: `Task closed: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_remove_task': {
        const parsed = TaskActionSchema.parse(args);
        const result = await client.removeTask(parsed.task_id);
        return {
          content: [
            {
              type: 'text',
              text: `Task removed: ${result ? 'Success' : 'Failed'}`
            }
          ]
        };
      }

      case 'kanboard_search_tasks': {
        const parsed = SearchTasksSchema.parse(args);
        const tasks = await client.searchTasks(parsed.project_id, parsed.query);
        return {
          content: [
            {
              type: 'text',
              text: `Search results:\n${JSON.stringify(tasks, null, 2)}`
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown task tool: ${name}`);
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