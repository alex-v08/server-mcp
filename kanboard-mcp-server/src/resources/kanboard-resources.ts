import { Resource } from '@modelcontextprotocol/sdk/types.js';
import { KanboardClient } from '../utils/kanboard-client.js';

export const kanboardResources: Resource[] = [
  {
    uri: 'kanboard://projects',
    name: 'Kanboard Projects',
    description: 'List all projects in Kanboard',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://project/{id}',
    name: 'Kanboard Project',
    description: 'Get details of a specific project',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://project/{id}/tasks',
    name: 'Project Tasks',
    description: 'Get all tasks for a specific project',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://project/{id}/board',
    name: 'Project Board',
    description: 'Get board structure for a specific project',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://project/{id}/columns',
    name: 'Project Columns',
    description: 'Get all columns for a specific project',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://project/{id}/swimlanes',
    name: 'Project Swimlanes',
    description: 'Get all swimlanes for a specific project',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://task/{id}',
    name: 'Kanboard Task',
    description: 'Get details of a specific task',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://users',
    name: 'Kanboard Users',
    description: 'List all users in Kanboard',
    mimeType: 'application/json'
  },
  {
    uri: 'kanboard://user/{id}',
    name: 'Kanboard User',
    description: 'Get details of a specific user',
    mimeType: 'application/json'
  }
];

export async function handleKanboardResource(
  uri: string,
  client: KanboardClient
): Promise<any> {
  const url = new URL(uri);
  const pathParts = url.pathname.split('/').filter(part => part !== '');

  try {
    switch (pathParts[0]) {
      case 'projects': {
        const projects = await client.getAllProjects();
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(projects, null, 2)
            }
          ]
        };
      }

      case 'project': {
        if (pathParts.length < 2) {
          throw new Error('Project ID is required');
        }
        
        const projectId = parseInt(pathParts[1]);
        if (isNaN(projectId)) {
          throw new Error('Invalid project ID');
        }

        if (pathParts.length === 2) {
          // Get project details
          const project = await client.getProject(projectId);
          return {
            contents: [
              {
                uri,
                mimeType: 'application/json',
                text: JSON.stringify(project, null, 2)
              }
            ]
          };
        }

        switch (pathParts[2]) {
          case 'tasks': {
            const tasks = await client.getAllTasks(projectId);
            return {
              contents: [
                {
                  uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(tasks, null, 2)
                }
              ]
            };
          }

          case 'board': {
            const board = await client.getBoard(projectId);
            return {
              contents: [
                {
                  uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(board, null, 2)
                }
              ]
            };
          }

          case 'columns': {
            const columns = await client.getColumns(projectId);
            return {
              contents: [
                {
                  uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(columns, null, 2)
                }
              ]
            };
          }

          case 'swimlanes': {
            const swimlanes = await client.getAllSwimlanes(projectId);
            return {
              contents: [
                {
                  uri,
                  mimeType: 'application/json',
                  text: JSON.stringify(swimlanes, null, 2)
                }
              ]
            };
          }

          default:
            throw new Error(`Unknown project resource: ${pathParts[2]}`);
        }
      }

      case 'task': {
        if (pathParts.length < 2) {
          throw new Error('Task ID is required');
        }
        
        const taskId = parseInt(pathParts[1]);
        if (isNaN(taskId)) {
          throw new Error('Invalid task ID');
        }

        const task = await client.getTask(taskId);
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(task, null, 2)
            }
          ]
        };
      }

      case 'users': {
        const users = await client.getAllUsers();
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(users, null, 2)
            }
          ]
        };
      }

      case 'user': {
        if (pathParts.length < 2) {
          throw new Error('User ID is required');
        }
        
        const userId = parseInt(pathParts[1]);
        if (isNaN(userId)) {
          throw new Error('Invalid user ID');
        }

        const user = await client.getUser(userId);
        return {
          contents: [
            {
              uri,
              mimeType: 'application/json',
              text: JSON.stringify(user, null, 2)
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown resource type: ${pathParts[0]}`);
    }
  } catch (error) {
    return {
      contents: [
        {
          uri,
          mimeType: 'text/plain',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }
      ]
    };
  }
}