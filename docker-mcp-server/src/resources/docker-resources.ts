import Docker from 'dockerode';

const docker = new Docker({ socketPath: '/var/run/docker.sock' });

// Definiciones de recursos
export const dockerResourceDefinitions = [
  {
    uri: 'docker://system/overview',
    name: 'Resumen del Sistema Docker',
    description: 'Información general del sistema Docker',
    mimeType: 'application/json'
  },
  {
    uri: 'docker://containers/running',
    name: 'Contenedores en Ejecución',
    description: 'Lista de contenedores actualmente en ejecución',
    mimeType: 'application/json'
  },
  {
    uri: 'docker://images/summary',
    name: 'Resumen de Imágenes',
    description: 'Información sobre las imágenes Docker disponibles',
    mimeType: 'application/json'
  },
  {
    uri: 'docker://volumes/list',
    name: 'Volúmenes Docker',
    description: 'Lista de volúmenes Docker',
    mimeType: 'application/json'
  },
  {
    uri: 'docker://networks/list',
    name: 'Redes Docker',
    description: 'Lista de redes Docker configuradas',
    mimeType: 'application/json'
  },
  {
    uri: 'docker://system/disk-usage',
    name: 'Uso de Disco',
    description: 'Información sobre el uso de disco por Docker',
    mimeType: 'application/json'
  }
];

// Manejador de recursos
export async function handleDockerResource(uri: string) {
  try {
    switch (uri) {
      case 'docker://system/overview': {
        const info = await docker.info();
        const version = await docker.version();
        
        const overview = {
          docker: {
            version: version.Version,
            apiVersion: version.ApiVersion,
            goVersion: version.GoVersion,
            gitCommit: version.GitCommit,
            buildTime: version.BuildTime
          },
          system: {
            os: info.OperatingSystem,
            kernel: info.KernelVersion,
            architecture: info.Architecture,
            cpus: info.NCPU,
            memory: `${(info.MemTotal / 1024 / 1024 / 1024).toFixed(2)} GB`
          },
          containers: {
            total: info.Containers,
            running: info.ContainersRunning,
            paused: info.ContainersPaused,
            stopped: info.ContainersStopped
          },
          images: info.Images,
          driver: info.Driver,
          plugins: {
            volume: info.Plugins?.Volume || [],
            network: info.Plugins?.Network || []
          }
        };

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(overview, null, 2)
          }]
        };
      }

      case 'docker://containers/running': {
        const containers = await docker.listContainers({ all: false });
        
        const runningContainers = containers.map(c => ({
          id: c.Id.substring(0, 12),
          name: c.Names[0]?.replace('/', ''),
          image: c.Image,
          command: c.Command,
          created: new Date(c.Created * 1000).toLocaleString(),
          status: c.Status,
          ports: c.Ports.map(p => ({
            private: p.PrivatePort,
            public: p.PublicPort,
            type: p.Type
          })),
          labels: c.Labels,
          state: c.State
        }));

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify(runningContainers, null, 2)
          }]
        };
      }

      case 'docker://images/summary': {
        const images = await docker.listImages();
        
        const imageSummary = {
          totalImages: images.length,
          totalSize: images.reduce((acc, img) => acc + img.Size, 0),
          images: images.map(img => ({
            id: img.Id.substring(7, 19),
            repository: img.RepoTags?.[0] || '<none>',
            tags: img.RepoTags || [],
            size: img.Size,
            created: new Date(img.Created * 1000).toLocaleString(),
            labels: img.Labels || {}
          }))
        };

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({
              ...imageSummary,
              totalSizeFormatted: `${(imageSummary.totalSize / 1024 / 1024 / 1024).toFixed(2)} GB`
            }, null, 2)
          }]
        };
      }

      case 'docker://volumes/list': {
        const volumes = await docker.listVolumes();
        
        const volumeList = volumes.Volumes.map(v => ({
          name: v.Name,
          driver: v.Driver,
          mountpoint: v.Mountpoint,
          created: (v as any).CreatedAt,
          scope: v.Scope,
          options: v.Options || {},
          labels: v.Labels || {}
        }));

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({
              totalVolumes: volumes.Volumes.length,
              volumes: volumeList
            }, null, 2)
          }]
        };
      }

      case 'docker://networks/list': {
        const networks = await docker.listNetworks();
        
        const networkList = networks.map(n => ({
          id: n.Id.substring(0, 12),
          name: n.Name,
          driver: n.Driver,
          scope: n.Scope,
          internal: n.Internal,
          attachable: n.Attachable,
          ingress: n.Ingress,
          ipam: n.IPAM,
          created: n.Created,
          enableIPv6: n.EnableIPv6
        }));

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({
              totalNetworks: networks.length,
              networks: networkList
            }, null, 2)
          }]
        };
      }

      case 'docker://system/disk-usage': {
        const df = await docker.df();
        
        const diskUsage = {
          images: {
            count: df.Images.length,
            size: df.Images.reduce((acc: number, img: any) => acc + (img.Size || 0), 0),
            reclaimable: df.Images.reduce((acc: number, img: any) => acc + (img.SharedSize || 0), 0)
          },
          containers: {
            count: df.Containers.length,
            size: df.Containers.reduce((acc: number, c: any) => acc + (c.SizeRw || 0), 0)
          },
          volumes: {
            count: df.Volumes.length,
            size: df.Volumes.reduce((acc: number, v: any) => acc + (v.UsageData?.Size || 0), 0),
            reclaimable: df.Volumes.filter((v: any) => v.UsageData?.RefCount === 0).length
          },
          buildCache: {
            count: df.BuildCache?.length || 0,
            size: df.BuildCache?.reduce((acc: number, b: any) => acc + (b.Size || 0), 0) || 0
          }
        };

        const totalSize = diskUsage.images.size + diskUsage.containers.size + 
                         diskUsage.volumes.size + diskUsage.buildCache.size;

        return {
          contents: [{
            uri,
            mimeType: 'application/json',
            text: JSON.stringify({
              totalUsage: `${(totalSize / 1024 / 1024 / 1024).toFixed(2)} GB`,
              images: {
                ...diskUsage.images,
                sizeFormatted: `${(diskUsage.images.size / 1024 / 1024 / 1024).toFixed(2)} GB`,
                reclaimableFormatted: `${(diskUsage.images.reclaimable / 1024 / 1024 / 1024).toFixed(2)} GB`
              },
              containers: {
                ...diskUsage.containers,
                sizeFormatted: `${(diskUsage.containers.size / 1024 / 1024).toFixed(2)} MB`
              },
              volumes: {
                ...diskUsage.volumes,
                sizeFormatted: `${(diskUsage.volumes.size / 1024 / 1024 / 1024).toFixed(2)} GB`
              },
              buildCache: {
                ...diskUsage.buildCache,
                sizeFormatted: `${(diskUsage.buildCache.size / 1024 / 1024).toFixed(2)} MB`
              }
            }, null, 2)
          }]
        };
      }

      default:
        throw new Error(`Recurso no encontrado: ${uri}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      return {
        contents: [{
          uri,
          mimeType: 'application/json',
          text: JSON.stringify({ error: error.message }, null, 2)
        }]
      };
    }
    throw error;
  }
}