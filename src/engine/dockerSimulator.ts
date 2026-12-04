import type {
  DockerEngineState,
  SimulatedContainer,
  SimulatedImage,
} from '../types/course';

const REGISTRY_CATALOG: Record<string, { sizeMB: number; layers: number; defaultLogs: string[] }> = {
  'nginx:alpine': {
    sizeMB: 43,
    layers: 7,
    defaultLogs: [
      '10-listen-on-ipv6-by-default.sh: info: Getting the checksum of /etc/nginx/conf.d/default.conf',
      'nginx/1.27.2 started — listening on 0.0.0.0:80',
    ],
  },
  'nginx:latest': {
    sizeMB: 187,
    layers: 7,
    defaultLogs: [
      '/docker-entrypoint.sh: Configuration complete; ready for start up',
      'nginx/1.27.2 worker processes ready on port 80',
    ],
  },
  'postgres:16-alpine': {
    sizeMB: 242,
    layers: 9,
    defaultLogs: [
      'initdb: initializing database cluster in /var/lib/postgresql/data',
      'database system is ready to accept connections on port 5432',
    ],
  },
  'redis:7-alpine': {
    sizeMB: 41,
    layers: 6,
    defaultLogs: [
      'Redis 7.4.1 standalone mode initialized',
      'Ready to accept connections tcp on port 6379',
    ],
  },
  'node:22-alpine': {
    sizeMB: 136,
    layers: 5,
    defaultLogs: ['Node.js v22.11.0 runtime booted', 'Listening for HTTP requests on port 3000'],
  },
  'alpine:3.20': {
    sizeMB: 7.8,
    layers: 1,
    defaultLogs: ['Alpine Linux 3.20 shell ready'],
  },
  'python:3.12-slim': {
    sizeMB: 130,
    layers: 5,
    defaultLogs: ['Python 3.12.7 interpreter initialized', 'Uvicorn running on http://0.0.0.0:8000'],
  },
  'hello-world:latest': {
    sizeMB: 0.02,
    layers: 1,
    defaultLogs: [
      'Hello from Docker!',
      'This message shows that your installation appears to be working correctly.',
    ],
  },
};

export function createInitialEngineState(): DockerEngineState {
  return {
    containers: [
      {
        id: 'a4f91c2b8e10',
        name: 'frontend-nginx',
        image: 'nginx:alpine',
        status: 'running',
        ports: ['8080->80/tcp'],
        volumes: ['static-assets:/usr/share/nginx/html'],
        network: 'app-net',
        env: ['NGINX_PORT=80'],
        memoryLimit: '256m',
        restartPolicy: 'unless-stopped',
        createdAt: '2 minutes ago',
        logs: REGISTRY_CATALOG['nginx:alpine'].defaultLogs,
      },
      {
        id: '7d3e92a14c55',
        name: 'orders-db',
        image: 'postgres:16-alpine',
        status: 'running',
        ports: ['5432->5432/tcp'],
        volumes: ['pgdata:/var/lib/postgresql/data'],
        network: 'app-net',
        env: ['POSTGRES_DB=shop'],
        memoryLimit: '512m',
        restartPolicy: 'unless-stopped',
        createdAt: '2 minutes ago',
        logs: REGISTRY_CATALOG['postgres:16-alpine'].defaultLogs,
      },
    ],
    images: [
      { repository: 'nginx', tag: 'alpine', id: 'f89a1c3d02b1', sizeMB: 43, layers: 7 },
      { repository: 'postgres', tag: '16-alpine', id: 'c20e88b914d7', sizeMB: 242, layers: 9 },
      { repository: 'redis', tag: '7-alpine', id: '91b44f7e2a03', sizeMB: 41, layers: 6 },
      { repository: 'node', tag: '22-alpine', id: '6d2e11c5f980', sizeMB: 136, layers: 5 },
    ],
    volumes: [
      { name: 'pgdata', driver: 'local', mountpoint: '/var/lib/docker/volumes/pgdata/_data' },
      { name: 'static-assets', driver: 'local', mountpoint: '/var/lib/docker/volumes/static-assets/_data' },
    ],
    networks: [
      { name: 'bridge', driver: 'bridge', subnet: '172.17.0.0/16', custom: false },
      { name: 'host', driver: 'host', subnet: 'host-ns', custom: false },
      { name: 'none', driver: 'none', subnet: 'isolated', custom: false },
      { name: 'app-net', driver: 'bridge', subnet: '172.18.0.0/16', custom: true },
    ],
    events: [
      '2025-02-10T10:00:01Z network create app-net (driver=bridge)',
      '2025-02-10T10:00:02Z container start orders-db (image=postgres:16-alpine)',
      '2025-02-10T10:00:03Z container start frontend-nginx (image=nginx:alpine)',
    ],
    lastEvent: 'Engine initialized with app-net bridge, frontend-nginx, and orders-db.',
  };
}

function appendEvent(events: string[], entry: string): string[] {
  const sec = String(events.length + 4).padStart(2, '0');
  return [...events.slice(-19), `2025-02-10T10:01:${sec}Z ${entry}`];
}

function deterministicHash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const hex = (h >>> 0).toString(16).padStart(8, '0');
  return `${hex}${((h >>> 4) & 0xffff).toString(16).padStart(4, '0')}`;
}

function tokenizeCommand(raw: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current.length > 0) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current.length > 0) {
    tokens.push(current);
  }
  return tokens;
}

function normalizeImageName(imageArg: string): { repository: string; tag: string; full: string } {
  const parts = imageArg.split(':');
  const repository = parts[0];
  const tag = parts[1] || 'latest';
  return { repository, tag, full: `${repository}:${tag}` };
}

function findContainer(containers: SimulatedContainer[], ref: string): SimulatedContainer | undefined {
  return containers.find(
    (c) => c.name === ref || c.id === ref || c.id.startsWith(ref)
  );
}

export interface CommandResult {
  nextState: DockerEngineState;
  output: string;
  isError?: boolean;
  clearTerminal?: boolean;
}

export function executeDockerCommand(
  state: DockerEngineState,
  rawCommand: string
): CommandResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return { nextState: state, output: '' };
  }

  const tokens = tokenizeCommand(trimmed);
  const head = tokens[0].toLowerCase();

  if (head === 'clear') {
    return { nextState: state, output: '', clearTerminal: true };
  }

  if (head === 'reset') {
    const fresh = createInitialEngineState();
    return {
      nextState: fresh,
      output: 'Sandbox reset to default Docker Engine state (2 running containers, 2 volumes, app-net bridge).',
    };
  }

  if (head === 'help') {
    return {
      nextState: state,
      output: [
        'Supported Docker CLI commands in this sandbox:',
        '  docker run|create [-d] [--name NAME] [-p H:C] [-v V:P] [--network NET] [--restart POLICY] [--memory 256m] [--memory-reservation 128m] [--cpu-shares 512] [--read-only] IMAGE',
        '  docker ps [-a] [-q] [--filter status=exited|running|paused|created]',
        '  docker stop|start|restart|pause|unpause|kill|rm [-f] CONTAINER',
        '  docker rename OLD NEW | docker diff CONTAINER | docker cp SRC DST',
        '  docker images | docker pull|tag|rmi|history|search IMAGE | docker build -t NAME:TAG .',
        '  docker save -o FILE.tar IMAGE | docker load -i FILE.tar',
        '  docker export CONTAINER > FILE.tar | docker import FILE.tar REPO:TAG',
        '  docker container|image|volume|network|system prune | docker system df',
        '  docker volume ls|create|rm | docker network ls|create [-d bridge|macvlan|ipvlan|overlay]|inspect',
        '  docker inspect|logs|stats|events | docker scout cves|sbom|recommendations IMAGE | trivy image IMAGE',
        '  docker compose up [-d] | docker compose ps | docker compose down',
        '  clear | reset',
      ].join('\n'),
    };
  }

  // Trivy scanner shortcut
  if (head === 'trivy' && tokens[1] === 'image') {
    const imgTarget = tokens.slice(2).reverse().find((t) => !t.startsWith('-') && !['HIGH,CRITICAL', 'CRITICAL'].includes(t)) ?? 'nginx:alpine';
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `security scan trivy image=${imgTarget}`),
        lastEvent: `Trivy scanned ${imgTarget} (0 CRITICAL, 0 HIGH vulnerabilities).`,
      },
      output: [
        `2025-02-10T10:01:12Z INFO Vulnerability scanning is enabled for ${imgTarget}`,
        `${imgTarget} (alpine 3.20) — Total: 0 (HIGH: 0, CRITICAL: 0)`,
        'Status: PASSED CI/CD severity gate.',
      ].join('\n'),
    };
  }

  if (head !== 'docker') {
    return {
      nextState: state,
      output: `sh: ${tokens[0]}: command not found. Try "docker ps" or type "help".`,
      isError: true,
    };
  }

  const sub = tokens[1]?.toLowerCase();
  if (!sub) {
    return {
      nextState: state,
      output: 'Usage: docker [OPTIONS] COMMAND\nType "help" to view available sandbox commands.',
      isError: true,
    };
  }

  if (sub === 'help' || tokens.includes('--help')) {
    return executeDockerCommand(state, 'help');
  }

  // docker version / info
  if (sub === 'version') {
    return {
      nextState: state,
      output: [
        'Client: Docker Engine - Community (v27.3.1)',
        'Server: Docker Engine (containerd v1.7.23, runc v1.2.1, storage: overlay2, cgroups: v2)',
      ].join('\n'),
    };
  }

  if (sub === 'info') {
    const running = state.containers.filter((c) => c.status === 'running').length;
    const paused = state.containers.filter((c) => c.status === 'paused').length;
    const stopped = state.containers.length - running - paused;
    return {
      nextState: state,
      output: [
        `Containers: ${state.containers.length} (Running: ${running}, Paused: ${paused}, Stopped: ${stopped})`,
        `Images: ${state.images.length}`,
        `Volumes: ${state.volumes.length}  |  Networks: ${state.networks.length}`,
        'Storage Driver: overlay2  |  Cgroup Driver: systemd (v2)  |  Default Runtime: runc',
      ].join('\n'),
    };
  }

  // docker events
  if (sub === 'events') {
    return {
      nextState: state,
      output: [
        '--- Real-time Docker Daemon Event Stream (recent) ---',
        ...state.events,
      ].join('\n'),
    };
  }

  // docker ps [-a] [-q] [-aq] [--filter status=...]
  if (sub === 'ps') {
    const showAll = tokens.includes('-a') || tokens.includes('--all') || tokens.includes('-aq') || tokens.includes('-qa');
    const quiet = tokens.includes('-q') || tokens.includes('--quiet') || tokens.includes('-aq') || tokens.includes('-qa');
    const filterIdx = tokens.findIndex((t) => t === '--filter' || t === '-f');
    const filterExpr = filterIdx !== -1 ? tokens[filterIdx + 1] : '';
    const statusFilter = filterExpr?.startsWith('status=') ? filterExpr.slice('status='.length).toLowerCase() : '';

    let list = showAll || statusFilter
      ? state.containers
      : state.containers.filter((c) => c.status === 'running' || c.status === 'paused');

    if (statusFilter) {
      list = list.filter((c) => c.status === statusFilter);
    }

    if (quiet) {
      return {
        nextState: state,
        output: list.length ? list.map((c) => c.id.slice(0, 12)).join('\n') : '(no matching container IDs)',
      };
    }

    const header = 'CONTAINER ID   IMAGE                STATUS       PORTS              NETWORK    NAMES';
    if (list.length === 0) {
      return { nextState: state, output: `${header}\n(no containers matching filter)` };
    }
    const rows = list.map((c) => {
      const ports = c.ports.length ? c.ports.join(',') : '-';
      const statusLabel =
        c.status === 'running'
          ? 'Up'
          : c.status === 'paused'
            ? 'Up (Paused)'
            : c.status === 'created'
              ? 'Created'
              : 'Exited(0)';
      return `${c.id.slice(0, 12).padEnd(15)}${c.image.padEnd(21)}${statusLabel.padEnd(13)}${ports.padEnd(19)}${c.network.padEnd(11)}${c.name}`;
    });
    return { nextState: state, output: [header, ...rows].join('\n') };
  }

  // docker images / docker image ls|prune|history
  if (sub === 'images' || (sub === 'image' && tokens[2] === 'ls')) {
    const header = 'REPOSITORY          TAG          IMAGE ID       LAYERS   SIZE';
    const rows = state.images.map(
      (img) =>
        `${img.repository.padEnd(20)}${img.tag.padEnd(13)}${img.id.slice(0, 12).padEnd(15)}${String(img.layers).padEnd(9)}${img.sizeMB}MB`
    );
    return { nextState: state, output: [header, ...rows].join('\n') };
  }

  if (sub === 'image' && tokens[2] === 'prune') {
    const pruneAll = tokens.includes('-a') || tokens.includes('--all');
    const usedImages = new Set(state.containers.map((c) => c.image));
    const kept = pruneAll
      ? state.images.filter((i) => usedImages.has(`${i.repository}:${i.tag}`))
      : state.images.filter((i) => i.tag !== '<none>');
    const removedCount = state.images.length - kept.length;
    return {
      nextState: {
        ...state,
        images: kept,
        events: appendEvent(state.events, `image prune removed=${removedCount}`),
        lastEvent: `Pruned ${removedCount} unused/dangling image(s).`,
      },
      output: `Deleted ${removedCount} ${pruneAll ? 'unused' : 'dangling'} image(s).\nTotal reclaimed space: ${removedCount * 48}MB`,
    };
  }

  if (sub === 'history' || (sub === 'image' && tokens[2] === 'history')) {
    const imgArg = sub === 'history' ? tokens.slice(2).find((t) => !t.startsWith('-')) : tokens.slice(3).find((t) => !t.startsWith('-'));
    if (!imgArg) {
      return { nextState: state, output: 'Error: "docker history" requires an image name (e.g., docker history nginx:alpine).', isError: true };
    }
    const { repository, tag, full } = normalizeImageName(imgArg);
    const img = state.images.find((i) => i.repository === repository && i.tag === tag);
    if (!img) {
      return { nextState: state, output: `Error: No such image: ${imgArg}`, isError: true };
    }
    return {
      nextState: state,
      output: [
        `IMAGE          CREATED BY                                      SIZE`,
        `${img.id.slice(0, 12)}   CMD ["entrypoint"]                              0B`,
        `<missing>      COPY app/ /app                                  ${Math.max(4, Math.round(img.sizeMB * 0.15))}MB`,
        `<missing>      RUN install runtime packages                    ${Math.max(8, Math.round(img.sizeMB * 0.45))}MB`,
        `<missing>      ADD alpine-minirootfs /                         ${Math.max(5, Math.round(img.sizeMB * 0.40))}MB`,
        `Total: ${img.layers} immutable read-only layers (${full})`,
      ].join('\n'),
    };
  }

  if (sub === 'search') {
    const term = tokens[2] || 'nginx';
    return {
      nextState: state,
      output: [
        'NAME                DESCRIPTION                                 STARS     OFFICIAL',
        `${term.padEnd(20)}Official build of ${term.padEnd(26)}19420     [OK]`,
        `bitnami/${term.padEnd(12)}Hardened non-root ${term.padEnd(26)}1840`,
      ].join('\n'),
    };
  }

  if (sub === 'tag') {
    const srcArg = tokens[2];
    const dstArg = tokens[3];
    if (!srcArg || !dstArg) {
      return { nextState: state, output: 'Error: Usage: docker tag SOURCE_IMAGE[:TAG] TARGET_IMAGE[:TAG]', isError: true };
    }
    const src = normalizeImageName(srcArg);
    const dst = normalizeImageName(dstArg);
    const found = state.images.find((i) => i.repository === src.repository && i.tag === src.tag);
    if (!found) {
      return { nextState: state, output: `Error response from daemon: No such image: ${srcArg}`, isError: true };
    }
    const nextImgs = state.images.filter((i) => !(i.repository === dst.repository && i.tag === dst.tag));
    return {
      nextState: {
        ...state,
        images: [...nextImgs, { ...found, repository: dst.repository, tag: dst.tag }],
        events: appendEvent(state.events, `image tag ${src.full} -> ${dst.full}`),
        lastEvent: `Tagged image ${src.full} as ${dst.full} (shared SHA-256 layers).`,
      },
      output: `Tagged ${src.full} -> ${dst.full} (reuses exact same layers, 0 extra bytes).`,
    };
  }

  if (sub === 'rmi') {
    const imgArg = tokens.slice(2).find((t) => !t.startsWith('-'));
    if (!imgArg) {
      return { nextState: state, output: 'Error: "docker rmi" requires an image name or ID.', isError: true };
    }
    const { repository, tag, full } = normalizeImageName(imgArg);
    const target = state.images.find(
      (i) => (i.repository === repository && i.tag === tag) || i.id.startsWith(imgArg)
    );
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such image: ${imgArg}`, isError: true };
    }
    const inUse = state.containers.some((c) => c.image === `${target.repository}:${target.tag}`);
    if (inUse) {
      return {
        nextState: state,
        output: `Error response from daemon: conflict: unable to remove repository reference "${full}" — container is using its referenced image.`,
        isError: true,
      };
    }
    return {
      nextState: {
        ...state,
        images: state.images.filter((i) => !(i.repository === target.repository && i.tag === target.tag)),
        events: appendEvent(state.events, `image delete ${target.repository}:${target.tag}`),
        lastEvent: `Removed image ${target.repository}:${target.tag} (${target.sizeMB}MB freed).`,
      },
      output: `Untagged: ${target.repository}:${target.tag}\nDeleted: sha256:${target.id}`,
    };
  }

  if (sub === 'login' || sub === 'push') {
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `registry ${sub} ${tokens[2] ?? 'docker.io'}`),
        lastEvent: sub === 'login' ? 'Authenticated with Docker Hub (docker.io).' : `Pushed ${tokens[2] ?? 'image'} layers to registry.`,
      },
      output:
        sub === 'login'
          ? 'Login Succeeded (credentials stored securely for https://index.docker.io/v1/)'
          : `The push refers to repository [docker.io/${tokens[2] ?? 'myuser/app:1.0'}]\nPushed all layers — digest: sha256:${deterministicHash(tokens[2] ?? 'push')}`,
    };
  }

  // docker save / load (Images) and export / import (Containers)
  if (sub === 'save') {
    const outIdx = tokens.indexOf('-o');
    const outFile = outIdx !== -1 ? tokens[outIdx + 1] : 'image.tar';
    const imgArg = tokens.slice(2).find((t, idx) => !t.startsWith('-') && (outIdx === -1 || idx + 2 !== outIdx + 1));
    if (!imgArg) {
      return { nextState: state, output: 'Error: Usage: docker save -o archive.tar IMAGE', isError: true };
    }
    const { repository, tag, full } = normalizeImageName(imgArg);
    const img = state.images.find((i) => i.repository === repository && i.tag === tag);
    if (!img) {
      return { nextState: state, output: `Error response from daemon: reference does not exist: ${imgArg}`, isError: true };
    }
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `image save ${full} -> ${outFile}`),
        lastEvent: `Saved full OCI image ${full} (${img.layers} layers + tags) to ${outFile}.`,
      },
      output: `Saved image "${full}" -> ${outFile} (${img.sizeMB}MB, ${img.layers} layers + full metadata & tags preserved).`,
    };
  }

  if (sub === 'load') {
    const inIdx = tokens.indexOf('-i');
    const inFile = inIdx !== -1 ? tokens[inIdx + 1] : 'image.tar';
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `image load ${inFile}`),
        lastEvent: `Loaded OCI image archive from ${inFile} (layers & tags restored).`,
      },
      output: `Loaded image from ${inFile}: all read-only layers, history, and tags restored into local store.`,
    };
  }

  if (sub === 'export') {
    const ref = tokens.slice(2).find((t) => !t.startsWith('-') && t !== '>');
    const target = ref ? findContainer(state.containers, ref) : undefined;
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${ref ?? ''}`, isError: true };
    }
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `container export ${target.name}`),
        lastEvent: `Exported flattened filesystem snapshot of container "${target.name}".`,
      },
      output: `Exported live filesystem of container "${target.name}" as 1 flattened tar archive (note: image layer history & CMD metadata are NOT included).`,
    };
  }

  if (sub === 'import') {
    const file = tokens[2] || 'container.tar';
    const targetTag = tokens[3] || 'imported-app:flat';
    const { repository, tag, full } = normalizeImageName(targetTag);
    const id = deterministicHash(`import-${full}-${file}`);
    const filtered = state.images.filter((i) => !(i.repository === repository && i.tag === tag));
    return {
      nextState: {
        ...state,
        images: [...filtered, { repository, tag, id, sizeMB: 62, layers: 1 }],
        events: appendEvent(state.events, `image import ${file} -> ${full}`),
        lastEvent: `Imported flattened 1-layer image ${full} from ${file}.`,
      },
      output: `sha256:${id}\nImported "${file}" as single-layer image "${full}" (1 layer, no prior history).`,
    };
  }

  // docker scout cves|sbom|recommendations
  if (sub === 'scout') {
    const action = tokens[2] || 'cves';
    const imgArg = tokens[3] || 'nginx:alpine';
    const out =
      action === 'sbom'
        ? `SBOM for ${imgArg}: 42 packages indexed (SPDX JSON ready, 0 unknown licenses).`
        : action === 'recommendations'
          ? `Base image recommendations for ${imgArg}:\n  ✓ Current base alpine:3.20 is up to date (0 Critical CVEs).`
          : `Docker Scout CVE report for ${imgArg}:\n  0C   0H   1M   2L  (42 packages scanned — safe for production).`;
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `security scout ${action} ${imgArg}`),
        lastEvent: `Docker Scout ran "${action}" audit on ${imgArg}.`,
      },
      output: out,
    };
  }

  // docker system prune | df
  if (sub === 'system') {
    const action = tokens[2];
    if (action === 'df') {
      const imgSize = state.images.reduce((acc, i) => acc + i.sizeMB, 0);
      return {
        nextState: state,
        output: [
          'TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE',
          `Images          ${String(state.images.length).padEnd(10)}${String(Math.min(state.images.length, state.containers.length)).padEnd(10)}${imgSize}MB`.padEnd(42) + '48MB (12%)',
          `Containers      ${String(state.containers.length).padEnd(10)}${String(state.containers.filter((c) => c.status === 'running').length).padEnd(10)}14MB`,
          `Local Volumes   ${String(state.volumes.length).padEnd(10)}${String(state.volumes.length).padEnd(10)}180MB`,
        ].join('\n'),
      };
    }
    if (action === 'prune') {
      const removedContainers = state.containers.filter((c) => c.status === 'exited');
      const keptContainers = state.containers.filter((c) => c.status !== 'exited');
      return {
        nextState: {
          ...state,
          containers: keptContainers,
          events: appendEvent(state.events, `system prune removed_containers=${removedContainers.length}`),
          lastEvent: `System prune removed ${removedContainers.length} stopped container(s) & dangling cache (named volumes preserved).`,
        },
        output: [
          `Deleted stopped containers: ${removedContainers.length}`,
          'Deleted dangling (<none>) images & unused build cache.',
          'Note: Named volumes were preserved (pass --volumes to include them).',
        ].join('\n'),
      };
    }
  }

  if (sub === 'container' && tokens[2] === 'prune') {
    const removed = state.containers.filter((c) => c.status === 'exited').length;
    return {
      nextState: {
        ...state,
        containers: state.containers.filter((c) => c.status !== 'exited'),
        events: appendEvent(state.events, `container prune removed=${removed}`),
        lastEvent: `Pruned ${removed} stopped container(s).`,
      },
      output: `Deleted ${removed} stopped container(s).`,
    };
  }

  // docker pull
  if (sub === 'pull') {
    const target = tokens[2];
    if (!target) {
      return {
        nextState: state,
        output: 'Error: "docker pull" requires 1 argument (e.g., docker pull redis:7-alpine).',
        isError: true,
      };
    }
    const { repository, tag, full } = normalizeImageName(target);
    const exists = state.images.find((i) => i.repository === repository && i.tag === tag);
    if (exists) {
      return {
        nextState: { ...state, lastEvent: `Image ${full} already cached locally.` },
        output: `${tag}: Pulling from library/${repository}\nDigest: sha256:${exists.id}...\nStatus: Image is up to date for ${full}`,
      };
    }
    const meta = REGISTRY_CATALOG[full] ?? { sizeMB: 95, layers: 6, defaultLogs: ['Container started'] };
    const newImage: SimulatedImage = {
      repository,
      tag,
      id: deterministicHash(full),
      sizeMB: meta.sizeMB,
      layers: meta.layers,
    };
    return {
      nextState: {
        ...state,
        images: [...state.images, newImage],
        lastEvent: `Pulled ${full} (${meta.layers} read-only Overlay2 layers, ${meta.sizeMB}MB).`,
      },
      output: [
        `${tag}: Pulling from library/${repository}`,
        `Downloading ${meta.layers} read-only layers (${meta.sizeMB}MB)...`,
        `Digest: sha256:${newImage.id}4b9e2c1a`,
        `Status: Downloaded newer image for ${full}`,
      ].join('\n'),
    };
  }

  // docker build
  if (sub === 'build') {
    const tagIdx = tokens.indexOf('-t');
    const tagVal = tagIdx !== -1 ? tokens[tagIdx + 1] : 'custom-app:latest';
    if (!tagVal || tagVal.startsWith('-')) {
      return {
        nextState: state,
        output: 'Error: provide an image tag with -t (e.g., docker build -t myapp:1.0 .)',
        isError: true,
      };
    }
    const { repository, tag, full } = normalizeImageName(tagVal);
    const id = deterministicHash(`build-${full}-${state.images.length}`);
    const filtered = state.images.filter((i) => !(i.repository === repository && i.tag === tag));
    const built: SimulatedImage = { repository, tag, id, sizeMB: 118, layers: 6 };
    return {
      nextState: {
        ...state,
        images: [...filtered, built],
        lastEvent: `BuildKit built multi-stage image ${full} (118MB, 6 layers).`,
      },
      output: [
        '#1 [internal] load build definition from Dockerfile',
        '#2 [builder 1/3] FROM node:22-alpine (CACHED)',
        '#3 [builder 2/3] COPY package*.json ./ && RUN npm ci (CACHED)',
        '#4 [builder 3/3] COPY . . && RUN npm run build (DONE 1.8s)',
        '#5 [runtime 2/2] COPY --from=builder /app/dist ./dist (DONE 0.2s)',
        `#6 exporting to image => naming to docker.io/library/${full} (sha256:${id})`,
      ].join('\n'),
    };
  }

  // docker run | docker create
  if (sub === 'run' || sub === 'create') {
    const isCreateOnly = sub === 'create';
    let name = '';
    const ports: string[] = [];
    const volumes: string[] = [];
    const env: string[] = [];
    let network = 'bridge';
    let memoryLimit: string | undefined;
    let memoryReservation: string | undefined;
    let cpuShares: number | undefined;
    let restartPolicy: string | undefined;
    let readOnly = false;
    let imageArg = '';

    for (let i = 2; i < tokens.length; i++) {
      const tok = tokens[i];
      if (tok === '-d' || tok === '--detach' || tok === '-it' || tok === '-i' || tok === '-t' || tok === '--rm') {
        continue;
      }
      if (tok === '--read-only') {
        readOnly = true;
        continue;
      }
      if (tok === '--name') {
        name = tokens[++i] || '';
        continue;
      }
      if (tok.startsWith('--name=')) {
        name = tok.slice('--name='.length);
        continue;
      }
      if (tok === '-p' || tok === '--publish') {
        const val = tokens[++i];
        if (val) ports.push(val.replace(':', '->') + '/tcp');
        continue;
      }
      if (tok === '-v' || tok === '--volume') {
        const val = tokens[++i];
        if (val) volumes.push(val);
        continue;
      }
      if (tok === '-e' || tok === '--env') {
        const val = tokens[++i];
        if (val) env.push(val);
        continue;
      }
      if (tok === '--network' || tok === '--net') {
        network = tokens[++i] || 'bridge';
        continue;
      }
      if (tok.startsWith('--network=')) {
        network = tok.slice('--network='.length);
        continue;
      }
      if (tok === '--memory' || tok === '-m') {
        memoryLimit = tokens[++i];
        continue;
      }
      if (tok.startsWith('--memory=')) {
        memoryLimit = tok.slice('--memory='.length);
        continue;
      }
      if (tok === '--memory-reservation') {
        memoryReservation = tokens[++i];
        continue;
      }
      if (tok.startsWith('--memory-reservation=')) {
        memoryReservation = tok.slice('--memory-reservation='.length);
        continue;
      }
      if (tok === '--cpu-shares') {
        cpuShares = Number(tokens[++i]) || 1024;
        continue;
      }
      if (tok.startsWith('--cpu-shares=')) {
        cpuShares = Number(tok.slice('--cpu-shares='.length)) || 1024;
        continue;
      }
      if (tok === '--restart') {
        restartPolicy = tokens[++i];
        continue;
      }
      if (tok.startsWith('--restart=')) {
        restartPolicy = tok.slice('--restart='.length);
        continue;
      }
      if (tok === '--cpus' || tok === '--pids-limit' || tok === '--log-driver' || tok === '--log-opt' || tok === '--user' || tok === '--cap-drop' || tok === '--cap-add' || tok === '--security-opt' || tok === '--tmpfs') {
        i++;
        continue;
      }
      if (tok.startsWith('--cpus=') || tok.startsWith('--pids-limit=') || tok.startsWith('--log-driver=') || tok.startsWith('--cap-drop=') || tok.startsWith('--cap-add=') || tok.startsWith('--security-opt=')) {
        continue;
      }
      if (!tok.startsWith('-') && !imageArg) {
        imageArg = tok;
      }
    }

    if (!imageArg) {
      return {
        nextState: state,
        output: `Error: "docker ${sub}" requires an image name (e.g., docker ${sub} -d -p 8081:80 --name web nginx:alpine).`,
        isError: true,
      };
    }

    const netExists = state.networks.some((n) => n.name === network);
    if (!netExists) {
      return {
        nextState: state,
        output: `docker: Error response from daemon: network "${network}" not found. Create it with "docker network create ${network}".`,
        isError: true,
      };
    }

    const { repository, tag, full } = normalizeImageName(imageArg);
    const finalName = name || `${repository.replace(/[^a-z0-9]/gi, '')}-${state.containers.length + 1}`;

    if (state.containers.some((c) => c.name === finalName)) {
      return {
        nextState: state,
        output: `docker: Error response from daemon: Conflict. The container name "/${finalName}" is already in use.`,
        isError: true,
      };
    }

    // Auto-pull image if missing locally
    let nextImages = state.images;
    const pullNotes: string[] = [];
    if (!state.images.some((i) => i.repository === repository && i.tag === tag)) {
      const meta = REGISTRY_CATALOG[full] ?? { sizeMB: 84, layers: 5, defaultLogs: ['Process started on PID 1'] };
      nextImages = [
        ...state.images,
        { repository, tag, id: deterministicHash(full), sizeMB: meta.sizeMB, layers: meta.layers },
      ];
      pullNotes.push(`Unable to find image '${full}' locally`, `Pulling ${full} from Docker Hub...`);
    }

    // Auto-create named volumes if referenced
    let nextVolumes = state.volumes;
    for (const v of volumes) {
      const volName = v.split(':')[0];
      if (volName && !volName.startsWith('/') && !volName.startsWith('.')) {
        if (!nextVolumes.some((existing) => existing.name === volName)) {
          nextVolumes = [
            ...nextVolumes,
            {
              name: volName,
              driver: 'local',
              mountpoint: `/var/lib/docker/volumes/${volName}/_data`,
            },
          ];
        }
      }
    }

    const id = deterministicHash(`${finalName}-${full}-${state.containers.length}`);
    const catalogLogs = REGISTRY_CATALOG[full]?.defaultLogs ?? [
      `Started ${full} inside isolated PID/NET/MNT namespaces`,
      `Ready on network "${network}"`,
    ];

    const newContainer: SimulatedContainer = {
      id,
      name: finalName,
      image: full,
      status: isCreateOnly ? 'created' : 'running',
      ports,
      volumes,
      network,
      env,
      memoryLimit,
      memoryReservation,
      cpuShares,
      restartPolicy: restartPolicy ?? 'no',
      readOnly,
      createdAt: 'Just now',
      logs: catalogLogs,
    };

    const actionVerb = isCreateOnly ? 'Created' : 'Started';
    const extraNote = isCreateOnly
      ? `Created container "${finalName}" (${full}) in Created state — run "docker start ${finalName}" to launch PID 1.`
      : `Started container "${finalName}" (${full}) on network "${network}".`;

    return {
      nextState: {
        ...state,
        containers: [newContainer, ...state.containers],
        images: nextImages,
        volumes: nextVolumes,
        events: appendEvent(state.events, `container ${isCreateOnly ? 'create' : 'start'} ${finalName} (image=${full})`),
        lastEvent: `${actionVerb} container "${finalName}" (${full}) on network "${network}".`,
      },
      output: [...pullNotes, `${id}${id.slice(0, 8)}`, extraNote].join('\n'),
    };
  }

  // docker stop / start / restart / pause / unpause / kill
  if (sub === 'stop' || sub === 'start' || sub === 'restart' || sub === 'pause' || sub === 'unpause' || sub === 'kill') {
    const ref = tokens.slice(2).find((t) => !t.startsWith('-'));
    if (!ref) {
      return { nextState: state, output: `Error: "docker ${sub}" requires a container name or ID.`, isError: true };
    }
    const target = findContainer(state.containers, ref);
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${ref}`, isError: true };
    }
    if (sub === 'pause' && target.status !== 'running') {
      return { nextState: state, output: `Error response from daemon: Container "${target.name}" is not running.`, isError: true };
    }
    if (sub === 'unpause' && target.status !== 'paused') {
      return { nextState: state, output: `Error response from daemon: Container "${target.name}" is not paused.`, isError: true };
    }
    const nextStatus: SimulatedContainer['status'] =
      sub === 'stop' || sub === 'kill'
        ? 'exited'
        : sub === 'pause'
          ? 'paused'
          : 'running';
    const updated = state.containers.map((c) =>
      c.id === target.id ? { ...c, status: nextStatus } : c
    );
    const signalMsg =
      sub === 'stop'
        ? `Sent SIGTERM to PID 1 in "${target.name}" -> exited gracefully (code 0).`
        : sub === 'kill'
          ? `Sent immediate SIGKILL to "${target.name}" -> terminated instantly (Exit 137).`
          : sub === 'pause'
            ? `Froze all processes in "${target.name}" via cgroup freezer (RAM preserved).`
            : sub === 'unpause'
              ? `Resumed frozen processes in "${target.name}" -> running.`
              : sub === 'start'
                ? `Started namespaces for "${target.name}" -> running.`
                : `Restarted "${target.name}" (SIGTERM -> fresh PID 1).`;
    return {
      nextState: {
        ...state,
        containers: updated,
        events: appendEvent(state.events, `container ${sub} ${target.name}`),
        lastEvent: signalMsg,
      },
      output: `${target.name}\n${signalMsg}`,
    };
  }

  // docker rename
  if (sub === 'rename') {
    const oldName = tokens[2];
    const newName = tokens[3];
    if (!oldName || !newName) {
      return { nextState: state, output: 'Error: Usage: docker rename OLD_NAME NEW_NAME', isError: true };
    }
    const target = findContainer(state.containers, oldName);
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${oldName}`, isError: true };
    }
    if (state.containers.some((c) => c.name === newName)) {
      return { nextState: state, output: `Error response from daemon: name "/${newName}" is already in use.`, isError: true };
    }
    return {
      nextState: {
        ...state,
        containers: state.containers.map((c) => (c.id === target.id ? { ...c, name: newName } : c)),
        events: appendEvent(state.events, `container rename ${target.name} -> ${newName}`),
        lastEvent: `Renamed container "${target.name}" -> "${newName}" live without downtime.`,
      },
      output: `Renamed "${target.name}" to "${newName}" (PID 1 uninterrupted).`,
    };
  }

  // docker diff
  if (sub === 'diff') {
    const ref = tokens[2];
    const target = ref ? findContainer(state.containers, ref) : undefined;
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${ref ?? ''}`, isError: true };
    }
    return {
      nextState: state,
      output: [
        `Filesystem diff in writable upperdir for "${target.name}" (A=Added, C=Changed, D=Deleted):`,
        'C /etc',
        'A /var/log/runtime-health.log',
        'C /tmp/app.pid',
        'D /tmp/init-setup.lock',
      ].join('\n'),
    };
  }

  // docker cp
  if (sub === 'cp') {
    const src = tokens[2];
    const dst = tokens[3];
    if (!src || !dst) {
      return { nextState: state, output: 'Error: Usage: docker cp CONTAINER:SRC_PATH DEST_PATH | SRC_PATH CONTAINER:DEST_PATH', isError: true };
    }
    const containerToken = src.includes(':') ? src.split(':')[0] : dst.includes(':') ? dst.split(':')[0] : '';
    const target = containerToken ? findContainer(state.containers, containerToken) : undefined;
    if (!target) {
      return { nextState: state, output: `Error: specify an existing container with container:/path (e.g., docker cp frontend-nginx:/etc/nginx/nginx.conf ./nginx.conf).`, isError: true };
    }
    return {
      nextState: {
        ...state,
        events: appendEvent(state.events, `container copy ${src} -> ${dst}`),
        lastEvent: `Copied files between host and container "${target.name}" (${src} -> ${dst}).`,
      },
      output: `Successfully copied 4.2kB from ${src} to ${dst}.`,
    };
  }

  // docker rm
  if (sub === 'rm') {
    const force = tokens.includes('-f') || tokens.includes('--force');
    const ref = tokens.slice(2).find((t) => !t.startsWith('-'));
    if (!ref) {
      return { nextState: state, output: 'Error: "docker rm" requires a container name or ID.', isError: true };
    }
    const target = findContainer(state.containers, ref);
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${ref}`, isError: true };
    }
    if ((target.status === 'running' || target.status === 'paused') && !force) {
      return {
        nextState: state,
        output: `Error response from daemon: cannot remove active container "${target.name}". Stop it first or pass -f.`,
        isError: true,
      };
    }
    return {
      nextState: {
        ...state,
        containers: state.containers.filter((c) => c.id !== target.id),
        events: appendEvent(state.events, `container destroy ${target.name}`),
        lastEvent: `Removed container "${target.name}" and discarded its writable Overlay2 upperdir.`,
      },
      output: `${target.name}\nRemoved container and released writable upperdir layer (named volumes remain intact).`,
    };
  }

  // docker logs
  if (sub === 'logs') {
    const ref = tokens.slice(2).find((t) => !t.startsWith('-'));
    const target = ref ? findContainer(state.containers, ref) : undefined;
    if (!target) {
      return { nextState: state, output: `Error response from daemon: No such container: ${ref ?? ''}`, isError: true };
    }
    return { nextState: state, output: target.logs.join('\n') };
  }

  // docker inspect
  if (sub === 'inspect') {
    const ref = tokens[2];
    const target = ref ? findContainer(state.containers, ref) : undefined;
    if (!target) {
      const img = ref
        ? state.images.find((i) => `${i.repository}:${i.tag}` === ref || i.repository === ref || i.id.startsWith(ref))
        : undefined;
      if (img) {
        return {
          nextState: state,
          output: JSON.stringify(
            {
              Id: `sha256:${img.id}`,
              RepoTags: [`${img.repository}:${img.tag}`],
              Architecture: 'amd64',
              Os: 'linux',
              SizeMB: img.sizeMB,
              RootFS: { Type: 'layers', LayerCount: img.layers },
            },
            null,
            2
          ),
        };
      }
      return { nextState: state, output: `Error: No such object: ${ref ?? ''}`, isError: true };
    }
    return {
      nextState: state,
      output: JSON.stringify(
        {
          Id: target.id,
          Name: `/${target.name}`,
          Image: target.image,
          RestartCount: 0,
          State: {
            Status: target.status,
            Running: target.status === 'running',
            Paused: target.status === 'paused',
            OOMKilled: false,
            ExitCode: 0,
          },
          HostConfig: {
            NetworkMode: target.network,
            Memory: target.memoryLimit ?? 'unlimited',
            MemoryReservation: target.memoryReservation ?? 'none',
            CpuShares: target.cpuShares ?? 1024,
            RestartPolicy: { Name: target.restartPolicy ?? 'no' },
            ReadonlyRootfs: Boolean(target.readOnly),
          },
          Mounts: target.volumes,
          Ports: target.ports,
        },
        null,
        2
      ),
    };
  }

  // docker stats
  if (sub === 'stats') {
    const running = state.containers.filter((c) => c.status === 'running');
    const header = 'NAME                CPU %     MEM USAGE / LIMIT      NET I/O';
    if (running.length === 0) {
      return { nextState: state, output: `${header}\n(no running containers)` };
    }
    const rows = running.map((c, idx) => {
      const cpu = (0.4 + idx * 0.7).toFixed(2) + '%';
      const mem = `${18 + idx * 24}MiB / ${c.memoryLimit ?? '2GiB'}`;
      return `${c.name.padEnd(20)}${cpu.padEnd(10)}${mem.padEnd(23)}${1.2 + idx * 0.8}MB / 420kB`;
    });
    return { nextState: state, output: [header, ...rows].join('\n') };
  }

  // docker volume
  if (sub === 'volume') {
    const action = tokens[2];
    if (action === 'ls') {
      const header = 'DRIVER    VOLUME NAME';
      const rows = state.volumes.map((v) => `${v.driver.padEnd(10)}${v.name}`);
      return { nextState: state, output: [header, ...rows].join('\n') };
    }
    if (action === 'create') {
      const name = tokens[3];
      if (!name) {
        return { nextState: state, output: 'Error: provide a volume name (e.g., docker volume create cache-data).', isError: true };
      }
      if (state.volumes.some((v) => v.name === name)) {
        return { nextState: state, output: name };
      }
      return {
        nextState: {
          ...state,
          volumes: [
            ...state.volumes,
            { name, driver: 'local', mountpoint: `/var/lib/docker/volumes/${name}/_data` },
          ],
          lastEvent: `Created managed Docker volume "${name}" under /var/lib/docker/volumes.`,
        },
        output: name,
      };
    }
    if (action === 'rm') {
      const name = tokens[3];
      if (!name || !state.volumes.some((v) => v.name === name)) {
        return { nextState: state, output: `Error: No such volume: ${name ?? ''}`, isError: true };
      }
      const inUse = state.containers.some((c) => c.volumes.some((m) => m.startsWith(`${name}:`)));
      if (inUse) {
        return {
          nextState: state,
          output: `Error response from daemon: remove ${name}: volume is in use by a container.`,
          isError: true,
        };
      }
      return {
        nextState: {
          ...state,
          volumes: state.volumes.filter((v) => v.name !== name),
          lastEvent: `Removed unused volume "${name}".`,
        },
        output: name,
      };
    }
    if (action === 'prune') {
      const used = new Set(state.containers.flatMap((c) => c.volumes.map((v) => v.split(':')[0])));
      const kept = state.volumes.filter((v) => used.has(v.name));
      const removed = state.volumes.length - kept.length;
      return {
        nextState: {
          ...state,
          volumes: kept,
          events: appendEvent(state.events, `volume prune removed=${removed}`),
          lastEvent: `Pruned ${removed} unused volume(s).`,
        },
        output: `Deleted ${removed} unused local volume(s).`,
      };
    }
  }

  // docker network
  if (sub === 'network') {
    const action = tokens[2];
    if (action === 'ls') {
      const header = 'NAME           DRIVER    SUBNET';
      const rows = state.networks.map(
        (n) => `${n.name.padEnd(15)}${n.driver.padEnd(10)}${n.subnet}`
      );
      return { nextState: state, output: [header, ...rows].join('\n') };
    }
    if (action === 'create') {
      const driverIdx = tokens.findIndex((t) => t === '-d' || t === '--driver');
      const rawDriver = driverIdx !== -1 ? tokens[driverIdx + 1] : 'bridge';
      const allowedDrivers = ['bridge', 'overlay', 'macvlan', 'ipvlan', 'host', 'none'] as const;
      const driver = (allowedDrivers.includes(rawDriver as typeof allowedDrivers[number])
        ? rawDriver
        : 'bridge') as typeof allowedDrivers[number];
      const name = tokens.slice(3).reverse().find((t) => !t.startsWith('-') && t !== rawDriver);
      if (!name) {
        return { nextState: state, output: 'Error: provide a network name (e.g., docker network create backend).', isError: true };
      }
      if (state.networks.some((n) => n.name === name)) {
        return { nextState: state, output: `Error response from daemon: network with name ${name} already exists`, isError: true };
      }
      const subnetOctet = 18 + state.networks.length;
      const subnet = driver === 'macvlan' || driver === 'ipvlan' ? `192.168.${subnetOctet}.0/24` : `172.${subnetOctet}.0.0/16`;
      return {
        nextState: {
          ...state,
          networks: [
            ...state.networks,
            { name, driver, subnet, custom: true },
          ],
          events: appendEvent(state.events, `network create ${name} (driver=${driver})`),
          lastEvent: `Created ${driver} network "${name}" (${subnet}).`,
        },
        output: `${deterministicHash(`net-${name}`)}\nCreated ${driver} network "${name}" (${subnet}).`,
      };
    }
    if (action === 'prune') {
      const used = new Set(state.containers.map((c) => c.network));
      const kept = state.networks.filter((n) => !n.custom || used.has(n.name));
      const removed = state.networks.length - kept.length;
      return {
        nextState: {
          ...state,
          networks: kept,
          events: appendEvent(state.events, `network prune removed=${removed}`),
          lastEvent: `Pruned ${removed} unused custom network(s).`,
        },
        output: `Deleted ${removed} unused custom network(s).`,
      };
    }
    if (action === 'inspect') {
      const name = tokens[3];
      const net = state.networks.find((n) => n.name === name);
      if (!net) {
        return { nextState: state, output: `Error: No such network: ${name ?? ''}`, isError: true };
      }
      const attached = state.containers.filter((c) => c.network === net.name).map((c) => c.name);
      return {
        nextState: state,
        output: JSON.stringify(
          { Name: net.name, Driver: net.driver, Subnet: net.subnet, EmbeddedDNS: net.custom, Containers: attached },
          null,
          2
        ),
      };
    }
  }

  // docker compose
  if (sub === 'compose') {
    const action = tokens[2];
    if (action === 'up') {
      const hasApi = state.containers.some((c) => c.name === 'compose-api');
      const hasCache = state.containers.some((c) => c.name === 'compose-redis');
      const additions: SimulatedContainer[] = [];
      if (!hasApi) {
        additions.push({
          id: deterministicHash('compose-api'),
          name: 'compose-api',
          image: 'node:22-alpine',
          status: 'running',
          ports: ['3000->3000/tcp'],
          volumes: [],
          network: 'app-net',
          env: ['REDIS_HOST=compose-redis', 'DB_HOST=orders-db'],
          memoryLimit: '256m',
          createdAt: 'Just now',
          logs: ['API server connected to compose-redis:6379 and orders-db:5432', 'Listening on :3000'],
        });
      }
      if (!hasCache) {
        additions.push({
          id: deterministicHash('compose-redis'),
          name: 'compose-redis',
          image: 'redis:7-alpine',
          status: 'running',
          ports: ['6379->6379/tcp'],
          volumes: [],
          network: 'app-net',
          env: [],
          memoryLimit: '128m',
          createdAt: 'Just now',
          logs: REGISTRY_CATALOG['redis:7-alpine'].defaultLogs,
        });
      }
      return {
        nextState: {
          ...state,
          containers: [...additions, ...state.containers],
          lastEvent: 'Docker Compose reconciled stack (compose-redis + compose-api) on app-net.',
        },
        output: [
          '[+] Running 3/3',
          ' ✔ Network app-net         Ready',
          ' ✔ Container compose-redis Started (healthy)',
          ' ✔ Container compose-api   Started (depends_on: compose-redis)',
        ].join('\n'),
      };
    }
    if (action === 'down') {
      const remaining = state.containers.filter(
        (c) => c.name !== 'compose-api' && c.name !== 'compose-redis'
      );
      return {
        nextState: {
          ...state,
          containers: remaining,
          lastEvent: 'Docker Compose stopped and removed stack containers (named volumes preserved).',
        },
        output: [
          '[+] Running 2/2',
          ' ✔ Container compose-api   Removed',
          ' ✔ Container compose-redis Removed',
          'Note: Named volumes remain preserved unless --volumes (-v) is specified.',
        ].join('\n'),
      };
    }
    if (action === 'ps') {
      const stack = state.containers.filter((c) => c.network === 'app-net');
      const header = 'NAME                IMAGE                STATUS    PORTS';
      const rows = stack.map(
        (c) => `${c.name.padEnd(20)}${c.image.padEnd(21)}${c.status.padEnd(10)}${c.ports.join(',') || '-'}`
      );
      return { nextState: state, output: [header, ...rows].join('\n') };
    }
  }

  return {
    nextState: state,
    output: `docker: '${sub}' is not a supported sandbox command. Type "help" for available commands.`,
    isError: true,
  };
}
