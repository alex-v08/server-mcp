import { Prompt } from '@modelcontextprotocol/sdk/types.js';
import { KanboardClient } from '../utils/kanboard-client.js';

export const kanboardPrompts: Prompt[] = [
  {
    name: 'kanboard_project_overview',
    description: 'Generate a comprehensive overview of a Kanboard project',
    arguments: [
      {
        name: 'project_id',
        description: 'The ID of the project to analyze',
        required: true
      }
    ]
  },
  {
    name: 'kanboard_task_analysis',
    description: 'Analyze tasks in a project and provide insights',
    arguments: [
      {
        name: 'project_id',
        description: 'The ID of the project to analyze',
        required: true
      }
    ]
  },
  {
    name: 'kanboard_board_status',
    description: 'Get current board status and workflow analysis',
    arguments: [
      {
        name: 'project_id',
        description: 'The ID of the project to analyze',
        required: true
      }
    ]
  },
  {
    name: 'kanboard_productivity_report',
    description: 'Generate a productivity report for a project',
    arguments: [
      {
        name: 'project_id',
        description: 'The ID of the project to analyze',
        required: true
      }
    ]
  }
];

export async function handleKanboardPrompt(
  name: string,
  args: Record<string, string>,
  client: KanboardClient
): Promise<any> {
  try {
    const projectId = parseInt(args.project_id);
    if (isNaN(projectId)) {
      throw new Error('Invalid project ID');
    }

    switch (name) {
      case 'kanboard_project_overview': {
        const [project, tasks, columns, swimlanes, board] = await Promise.all([
          client.getProject(projectId),
          client.getAllTasks(projectId),
          client.getColumns(projectId),
          client.getAllSwimlanes(projectId),
          client.getBoard(projectId)
        ]);

        const prompt = `# Kanboard Project Overview

## Project Information
- **Name**: ${project?.name || 'Unknown'}
- **Description**: ${project?.description || 'No description'}
- **Status**: ${project?.is_active === '1' ? 'Active' : 'Inactive'}
- **Total Tasks**: ${Array.isArray(tasks) ? tasks.length : 0}
- **Total Columns**: ${Array.isArray(columns) ? columns.length : 0}
- **Total Swimlanes**: ${Array.isArray(swimlanes) ? swimlanes.length : 0}

## Board Structure
${JSON.stringify(board, null, 2)}

## Project Data
**Project Details:**
${JSON.stringify(project, null, 2)}

**Tasks:**
${JSON.stringify(tasks, null, 2)}

**Columns:**
${JSON.stringify(columns, null, 2)}

**Swimlanes:**
${JSON.stringify(swimlanes, null, 2)}

Please provide a comprehensive analysis of this Kanboard project, including:
1. Overall project health and status
2. Task distribution across columns
3. Workflow bottlenecks or issues
4. Recommendations for improvement
5. Key metrics and insights`;

        return {
          description: `Overview analysis for project ${project?.name || projectId}`,
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text',
                text: prompt
              }
            }
          ]
        };
      }

      case 'kanboard_task_analysis': {
        const tasks = await client.getAllTasks(projectId);
        const project = await client.getProject(projectId);

        const prompt = `# Kanboard Task Analysis

## Project: ${project?.name || 'Unknown'}

## Task Data
${JSON.stringify(tasks, null, 2)}

Please analyze these tasks and provide:
1. Task distribution by status/column
2. Overdue tasks identification
3. Task priority analysis
4. Workload distribution
5. Task completion patterns
6. Recommendations for task management improvement`;

        return {
          description: `Task analysis for project ${project?.name || projectId}`,
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text',
                text: prompt
              }
            }
          ]
        };
      }

      case 'kanboard_board_status': {
        const [board, columns] = await Promise.all([
          client.getBoard(projectId),
          client.getColumns(projectId)
        ]);
        const project = await client.getProject(projectId);

        const prompt = `# Kanboard Board Status Analysis

## Project: ${project?.name || 'Unknown'}

## Board Structure
${JSON.stringify(board, null, 2)}

## Column Configuration
${JSON.stringify(columns, null, 2)}

Please analyze the current board status and provide:
1. Column utilization and task distribution
2. Workflow bottlenecks identification
3. WIP (Work In Progress) limits analysis
4. Board efficiency assessment
5. Suggestions for board optimization
6. Workflow improvement recommendations`;

        return {
          description: `Board status analysis for project ${project?.name || projectId}`,
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text',
                text: prompt
              }
            }
          ]
        };
      }

      case 'kanboard_productivity_report': {
        const [project, tasks, board] = await Promise.all([
          client.getProject(projectId),
          client.getAllTasks(projectId),
          client.getBoard(projectId)
        ]);

        const prompt = `# Kanboard Productivity Report

## Project: ${project?.name || 'Unknown'}

## Project Data
**Project Info:**
${JSON.stringify(project, null, 2)}

**All Tasks:**
${JSON.stringify(tasks, null, 2)}

**Board Structure:**
${JSON.stringify(board, null, 2)}

Please generate a comprehensive productivity report including:
1. Task completion rates and trends
2. Time tracking analysis (if available)
3. Team productivity metrics
4. Project velocity assessment
5. Bottleneck identification
6. Performance recommendations
7. Goal achievement analysis
8. Resource utilization insights`;

        return {
          description: `Productivity report for project ${project?.name || projectId}`,
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text',
                text: prompt
              }
            }
          ]
        };
      }

      default:
        throw new Error(`Unknown prompt: ${name}`);
    }
  } catch (error) {
    return {
      description: `Error generating prompt: ${error instanceof Error ? error.message : String(error)}`,
      messages: [
        {
          role: 'user' as const,
          content: {
            type: 'text',
            text: `Error: ${error instanceof Error ? error.message : String(error)}`
          }
        }
      ]
    };
  }
}