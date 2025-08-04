import { z } from 'zod';
import Docker from 'dockerode';

const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Esquemas de validación
const ContainerListSchema = z.object({
  all: z.boolean().optional().default(false),
  filters: z.string().optional(),
});

const ContainerActionSchema = z.object({
  containerId: z.string().min(1, 'Container ID es requerido'),
  action: z.enum(['start', 'stop', 'restart', 'remove']),
  force: z.boolean().optional().default(false),
});

const ContainerCreateSchema = z.object({
  image: z.string().min(1, 'Imagen es requerida'),
  name: z.string().optional(),
  ports: z.record(z.string()).optional(),
  env: z.array(z.string()).optional(),
  volumes: z.record(z.string()).optional(),
  command: z.array(z.string()).optional(),
});

const ContainerLogsSchema = z.object({
  containerId: z.string().min(1, 'Container ID es requerido'),
  tail: z.number().optional().default(100),
  timestamps: z.boolean().optional().default(true),
  follow: z.boolean().optional().default(false),
});

const ImageActionSchema = z.object({
  imageName: z.string().min(1, 'Nombre de imagen es requerido'),
  tag: z.string().optional().default('latest'),
});

// Definiciones de herramientas
export const dockerToolDefinitions = [
  {
    name: 'docker_list_containers',
    description: 'Lista todos los contenedores Docker',
    inputSchema: {
      type: 'object',
      properties: {
        all: {
          type: 'boolean',
          description: 'Incluir contenedores detenidos'
        },
        filters: {
          type: 'string',
          description: 'Filtros en formato JSON'
        }
      }
    }
  },
  {
    name: 'docker_container_action',
    description: 'Ejecuta acciones en un contenedor (start, stop, restart, remove)',
    inputSchema: {
      type: 'object',
      properties: {
        containerId: {
          type: 'string',
          description: 'ID o nombre del contenedor'
        },
        action: {
          type: 'string',
          enum: ['start', 'stop', 'restart', 'remove'],
          description: 'Acción a ejecutar'
        },
        force: {
          type: 'boolean',
          description: 'Forzar la acción'
        }
      },
      required: ['containerId', 'action']
    }
  },
  {
    name: 'docker_create_container',
    description: 'Crea un nuevo contenedor Docker',
    inputSchema: {
      type: 'object',
      properties: {
        image: {
          type: 'string',
          description: 'Imagen Docker a usar'
        },
        name: {
          type: 'string',
          description: 'Nombre del contenedor'
        },
        ports: {
          type: 'object',
          description: 'Mapeo de puertos (host:container)'
        },
        env: {
          type: 'array',
          items: { type: 'string' },
          description: 'Variables de entorno'
        },
        volumes: {
          type: 'object',
          description: 'Mapeo de volúmenes'
        },
        command: {
          type: 'array',
          items: { type: 'string' },
          description: 'Comando a ejecutar'
        }
      },
      required: ['image']
    }
  },
  {
    name: 'docker_container_logs',
    description: 'Obtiene logs de un contenedor',
    inputSchema: {
      type: 'object',
      properties: {
        containerId: {
          type: 'string',
          description: 'ID o nombre del contenedor'
        },
        tail: {
          type: 'number',
          description: 'Número de líneas a mostrar'
        },
        timestamps: {
          type: 'boolean',
          description: 'Incluir timestamps'
        }
      },
      required: ['containerId']
    }
  },
  {
    name: 'docker_list_images',
    description: 'Lista todas las imágenes Docker',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  },
  {
    name: 'docker_pull_image',
    description: 'Descarga una imagen Docker',
    inputSchema: {
      type: 'object',
      properties: {
        imageName: {
          type: 'string',
          description: 'Nombre de la imagen'
        },
        tag: {
          type: 'string',
          description: 'Tag de la imagen'
        }
      },
      required: ['imageName']
    }
  },
  {
    name: 'docker_container_stats',
    description: 'Obtiene estadísticas de un contenedor',
    inputSchema: {
      type: 'object',
      properties: {
        containerId: {
          type: 'string',
          description: 'ID o nombre del contenedor'
        }
      },
      required: ['containerId']
    }
  },
  {
    name: 'docker_system_info',
    description: 'Obtiene información del sistema Docker',
    inputSchema: {
      type: 'object',
      properties: {}
    }
  }
];

// Manejador de herramientas
export async function handleDockerTool(name: string, args: any) {
  try {
    switch (name) {
      case 'docker_list_containers': {
        const params = ContainerListSchema.parse(args);
        const containers = await docker.listContainers({ all: params.all });
        
        const formattedContainers = containers.map(c => ({
          id: c.Id.substring(0, 12),
          name: c.Names[0]?.replace('/', ''),
          image: c.Image,
          status: c.Status,
          state: c.State,
          ports: c.Ports.map(p => `${p.PublicPort || ''}:${p.PrivatePort}`).join(', ')
        }));

        return {
          content: [{
            type: 'text',
            text: JSON.stringify(formattedContainers, null, 2)
          }]
        };
      }

      case 'docker_container_action': {
        const params = ContainerActionSchema.parse(args);
        const container = docker.getContainer(params.containerId);
        
        switch (params.action) {
          case 'start':
            await container.start();
            break;
          case 'stop':
            await container.stop();
            break;
          case 'restart':
            await container.restart();
            break;
          case 'remove':
            await container.remove({ force: params.force });
            break;
        }

        return {
          content: [{
            type: 'text',
            text: `Contenedor ${params.containerId}: ${params.action} ejecutado exitosamente`
          }]
        };
      }

      case 'docker_create_container': {
        const params = ContainerCreateSchema.parse(args);
        
        const createOptions: any = {
          Image: params.image,
          name: params.name,
          Env: params.env,
          Cmd: params.command,
          HostConfig: {}
        };

        if (params.ports) {
          createOptions.ExposedPorts = {};
          createOptions.HostConfig.PortBindings = {};
          
          for (const [host, container] of Object.entries(params.ports)) {
            const containerPort = `${container}/tcp`;
            createOptions.ExposedPorts[containerPort] = {};
            createOptions.HostConfig.PortBindings[containerPort] = [{ HostPort: host }];
          }
        }

        if (params.volumes) {
          createOptions.HostConfig.Binds = Object.entries(params.volumes)
            .map(([host, container]) => `${host}:${container}`);
        }

        const container = await docker.createContainer(createOptions);
        
        return {
          content: [{
            type: 'text',
            text: `Contenedor creado: ${container.id.substring(0, 12)}`
          }]
        };
      }

      case 'docker_container_logs': {
        const params = ContainerLogsSchema.parse(args);
        const container = docker.getContainer(params.containerId);
        
        const stream = await container.logs({
          stdout: true,
          stderr: true,
          tail: params.tail,
          timestamps: params.timestamps
        });

        const logs = stream.toString('utf8');

        return {
          content: [{
            type: 'text',
            text: logs || 'No hay logs disponibles'
          }]
        };
      }

      case 'docker_list_images': {
        const images = await docker.listImages();
        
        const formattedImages = images.map(img => ({
          id: img.Id.substring(7, 19),
          repository: img.RepoTags?.[0] || '<none>',
          size: `${(img.Size / 1024 / 1024).toFixed(2)} MB`,
          created: new Date(img.Created * 1000).toLocaleDateString()
        }));

        return {
          content: [{
            type: 'text',
            text: JSON.stringify(formattedImages, null, 2)
          }]
        };
      }

      case 'docker_pull_image': {
        const params = ImageActionSchema.parse(args);
        const imageName = `${params.imageName}:${params.tag}`;
        
        const stream = await docker.pull(imageName);
        
        // Esperar a que termine la descarga
        await new Promise((resolve, reject) => {
          docker.modem.followProgress(stream, (err: any, res: any) => {
            if (err) reject(err);
            else resolve(res);
          });
        });

        return {
          content: [{
            type: 'text',
            text: `Imagen ${imageName} descargada exitosamente`
          }]
        };
      }

      case 'docker_container_stats': {
        const { containerId } = args;
        const container = docker.getContainer(containerId);
        const stats = await container.stats({ stream: false });

        const cpuPercent = calculateCPUPercentUnix(stats);
        const memUsage = stats.memory_stats.usage / stats.memory_stats.limit * 100;

        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              cpu: `${cpuPercent.toFixed(2)}%`,
              memory: `${memUsage.toFixed(2)}%`,
              memoryUsage: `${(stats.memory_stats.usage / 1024 / 1024).toFixed(2)} MB`,
              memoryLimit: `${(stats.memory_stats.limit / 1024 / 1024).toFixed(2)} MB`,
              networkRx: `${(stats.networks?.eth0?.rx_bytes || 0 / 1024).toFixed(2)} KB`,
              networkTx: `${(stats.networks?.eth0?.tx_bytes || 0 / 1024).toFixed(2)} KB`
            }, null, 2)
          }]
        };
      }

      case 'docker_system_info': {
        const info = await docker.info();
        
        return {
          content: [{
            type: 'text',
            text: JSON.stringify({
              containers: info.Containers,
              containersRunning: info.ContainersRunning,
              containersPaused: info.ContainersPaused,
              containersStopped: info.ContainersStopped,
              images: info.Images,
              driver: info.Driver,
              dockerVersion: info.ServerVersion,
              kernelVersion: info.KernelVersion,
              operatingSystem: info.OperatingSystem,
              architecture: info.Architecture,
              cpus: info.NCPU,
              memory: `${(info.MemTotal / 1024 / 1024 / 1024).toFixed(2)} GB`
            }, null, 2)
          }]
        };
      }

      default:
        throw new Error(`Herramienta no encontrada: ${name}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      return {
        content: [{
          type: 'text',
          text: `Error: ${error.message}`
        }],
        isError: true
      };
    }
    throw error;
  }
}

// Función auxiliar para calcular CPU
function calculateCPUPercentUnix(stats: any): number {
  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
  const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
  const cpuCount = stats.cpu_stats.online_cpus || stats.cpu_stats.cpu_usage.percpu_usage?.length || 1;
  
  if (systemDelta > 0) {
    return (cpuDelta / systemDelta) * cpuCount * 100;
  }
  return 0;
}