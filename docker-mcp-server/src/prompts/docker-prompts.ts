// Definiciones de prompts
export const dockerPromptDefinitions = [
  {
    name: 'docker_health_check',
    description: 'Verifica el estado de salud del sistema Docker',
    arguments: [
      {
        name: 'detailed',
        description: 'Incluir información detallada',
        required: false
      }
    ]
  },
  {
    name: 'docker_cleanup',
    description: 'Guía para limpiar recursos Docker no utilizados',
    arguments: [
      {
        name: 'aggressive',
        description: 'Limpieza agresiva (eliminar todo lo no utilizado)',
        required: false
      }
    ]
  },
  {
    name: 'docker_troubleshoot',
    description: 'Ayuda para diagnosticar problemas con contenedores',
    arguments: [
      {
        name: 'containerId',
        description: 'ID del contenedor con problemas',
        required: true
      }
    ]
  },
  {
    name: 'docker_deploy_stack',
    description: 'Guía para desplegar una aplicación multi-contenedor',
    arguments: [
      {
        name: 'stackName',
        description: 'Nombre del stack a desplegar',
        required: true
      },
      {
        name: 'services',
        description: 'Lista de servicios a incluir',
        required: true
      }
    ]
  },
  {
    name: 'docker_security_audit',
    description: 'Auditoría de seguridad para contenedores e imágenes',
    arguments: []
  }
];

// Manejador de prompts
export async function handleDockerPrompt(name: string, args: any) {
  switch (name) {
    case 'docker_health_check': {
      const detailed = args?.detailed || false;
      
      const messages = [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Realiza un chequeo de salud del sistema Docker${detailed ? ' con información detallada' : ''}.`
          }
        },
        {
          role: 'assistant',
          content: {
            type: 'text',
            text: 'Voy a verificar el estado del sistema Docker. Primero obtendré información general del sistema.'
          }
        },
        {
          role: 'user',
          content: {
            type: 'resource',
            resource: {
              uri: 'docker://system/overview'
            }
          }
        }
      ];

      if (detailed) {
        messages.push(
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: 'Ahora verificaré el uso de disco y los contenedores en ejecución.'
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://system/disk-usage'
              }
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://containers/running'
              }
            }
          }
        );
      }

      return { messages };
    }

    case 'docker_cleanup': {
      const aggressive = args?.aggressive || false;
      
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Necesito limpiar recursos Docker no utilizados${aggressive ? ' de forma agresiva' : ''}.`
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: `Voy a guiarte en el proceso de limpieza de Docker. ${aggressive ? 'ADVERTENCIA: La limpieza agresiva eliminará TODOS los recursos no utilizados.' : 'Realizaré una limpieza segura.'} Primero, veamos el uso actual del disco.`
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://system/disk-usage'
              }
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: aggressive ? 
                'Para una limpieza agresiva, ejecuta estos comandos:\n1. docker container prune -f\n2. docker image prune -a -f\n3. docker volume prune -f\n4. docker network prune -f\n5. docker system prune -a --volumes -f' :
                'Para una limpieza segura, ejecuta estos comandos:\n1. docker container prune\n2. docker image prune\n3. docker volume prune (revisa antes qué volúmenes se eliminarán)'
            }
          }
        ]
      };
    }

    case 'docker_troubleshoot': {
      const containerId = args?.containerId;
      
      if (!containerId) {
        throw new Error('Container ID es requerido para troubleshooting');
      }

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Necesito diagnosticar problemas con el contenedor ${containerId}.`
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: `Voy a diagnosticar el contenedor ${containerId}. Comenzaré obteniendo sus logs y estadísticas.`
            }
          },
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Usa las herramientas docker_container_logs y docker_container_stats para obtener información del contenedor ${containerId}.`
            }
          }
        ]
      };
    }

    case 'docker_deploy_stack': {
      const { stackName, services } = args;
      
      if (!stackName || !services) {
        throw new Error('stackName y services son requeridos');
      }

      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `Ayúdame a desplegar un stack Docker llamado "${stackName}" con los siguientes servicios: ${services}.`
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: `Te guiaré en el despliegue del stack "${stackName}". Primero, verificaré el estado actual del sistema Docker y las imágenes disponibles.`
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://system/overview'
              }
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: `Para desplegar el stack "${stackName}", necesitarás:\n\n1. Crear un archivo docker-compose.yml con los servicios: ${services}\n2. Verificar que todas las imágenes estén disponibles\n3. Configurar las redes y volúmenes necesarios\n4. Ejecutar: docker-compose up -d\n\n¿Necesitas ayuda con la configuración específica de algún servicio?`
            }
          }
        ]
      };
    }

    case 'docker_security_audit': {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: 'Realiza una auditoría de seguridad de mi entorno Docker.'
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: 'Voy a realizar una auditoría de seguridad completa de tu entorno Docker. Comenzaré revisando el sistema y los contenedores en ejecución.'
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://system/overview'
              }
            }
          },
          {
            role: 'user',
            content: {
              type: 'resource',
              resource: {
                uri: 'docker://containers/running'
              }
            }
          },
          {
            role: 'assistant',
            content: {
              type: 'text',
              text: `Basándome en la información recopilada, aquí están las verificaciones de seguridad clave:

1. **Imágenes**: Verificar que todas las imágenes provengan de fuentes confiables
2. **Contenedores como root**: Evitar ejecutar contenedores como usuario root
3. **Puertos expuestos**: Revisar qué puertos están expuestos públicamente
4. **Volúmenes montados**: Verificar permisos en volúmenes montados
5. **Redes**: Asegurar que las redes estén correctamente segmentadas
6. **Secretos**: No hardcodear credenciales en imágenes

Usa docker_list_images para revisar las imágenes y sus fuentes.`
            }
          }
        ]
      };
    }

    default:
      throw new Error(`Prompt no encontrado: ${name}`);
  }
}