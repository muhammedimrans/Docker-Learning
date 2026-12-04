import type {
  AnalyzedLayer,
  DockerfileAnalysis,
  DockerfileInstruction,
  RebuildTrigger,
} from '../types/course';

export const UNOPTIMIZED_DOCKERFILE: DockerfileInstruction[] = [
  {
    id: 'u1',
    keyword: 'FROM',
    args: 'node:latest',
    stage: 'single',
    sizeDeltaMB: 620,
    buildSec: 2.0,
    dependsOn: ['base'],
  },
  {
    id: 'u2',
    keyword: 'WORKDIR',
    args: '/app',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.1,
    dependsOn: ['none'],
  },
  {
    id: 'u3',
    keyword: 'COPY',
    args: '. .',
    stage: 'single',
    sizeDeltaMB: 45,
    buildSec: 1.2,
    dependsOn: ['source', 'deps'],
  },
  {
    id: 'u4',
    keyword: 'RUN',
    args: 'npm install && npm run build',
    stage: 'single',
    sizeDeltaMB: 280,
    buildSec: 24.5,
    dependsOn: ['deps', 'source'],
  },
  {
    id: 'u5',
    keyword: 'EXPOSE',
    args: '3000',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
  {
    id: 'u6',
    keyword: 'CMD',
    args: '["node", "dist/server.js"]',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
];

export const CACHED_SINGLE_STAGE_DOCKERFILE: DockerfileInstruction[] = [
  {
    id: 'c1',
    keyword: 'FROM',
    args: 'node:22-alpine',
    stage: 'single',
    sizeDeltaMB: 136,
    buildSec: 1.1,
    dependsOn: ['base'],
  },
  {
    id: 'c2',
    keyword: 'WORKDIR',
    args: '/app',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.1,
    dependsOn: ['none'],
  },
  {
    id: 'c3',
    keyword: 'COPY',
    args: 'package.json package-lock.json ./',
    stage: 'single',
    sizeDeltaMB: 0.4,
    buildSec: 0.2,
    dependsOn: ['deps'],
  },
  {
    id: 'c4',
    keyword: 'RUN',
    args: 'npm ci',
    stage: 'single',
    sizeDeltaMB: 210,
    buildSec: 18.0,
    dependsOn: ['deps'],
  },
  {
    id: 'c5',
    keyword: 'COPY',
    args: 'src ./src',
    stage: 'single',
    sizeDeltaMB: 8,
    buildSec: 0.4,
    dependsOn: ['source'],
  },
  {
    id: 'c6',
    keyword: 'RUN',
    args: 'npm run build',
    stage: 'single',
    sizeDeltaMB: 12,
    buildSec: 3.4,
    dependsOn: ['source'],
  },
  {
    id: 'c7',
    keyword: 'USER',
    args: 'node',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
  {
    id: 'c8',
    keyword: 'CMD',
    args: '["node", "dist/server.js"]',
    stage: 'single',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
];

export const MULTISTAGE_DOCKERFILE: DockerfileInstruction[] = [
  {
    id: 'm1',
    keyword: 'FROM',
    args: 'node:22-alpine AS builder',
    stage: 'builder',
    sizeDeltaMB: 136,
    buildSec: 1.1,
    dependsOn: ['base'],
  },
  {
    id: 'm2',
    keyword: 'WORKDIR',
    args: '/build',
    stage: 'builder',
    sizeDeltaMB: 0,
    buildSec: 0.1,
    dependsOn: ['none'],
  },
  {
    id: 'm3',
    keyword: 'COPY',
    args: 'package.json package-lock.json ./',
    stage: 'builder',
    sizeDeltaMB: 0.4,
    buildSec: 0.2,
    dependsOn: ['deps'],
  },
  {
    id: 'm4',
    keyword: 'RUN',
    args: 'npm ci',
    stage: 'builder',
    sizeDeltaMB: 210,
    buildSec: 18.0,
    dependsOn: ['deps'],
  },
  {
    id: 'm5',
    keyword: 'COPY',
    args: 'src ./src',
    stage: 'builder',
    sizeDeltaMB: 8,
    buildSec: 0.4,
    dependsOn: ['source'],
  },
  {
    id: 'm6',
    keyword: 'RUN',
    args: 'npm run build',
    stage: 'builder',
    sizeDeltaMB: 12,
    buildSec: 3.4,
    dependsOn: ['source'],
  },
  {
    id: 'm7',
    keyword: 'FROM',
    args: 'node:22-alpine AS runtime',
    stage: 'runtime',
    sizeDeltaMB: 136,
    buildSec: 0.6,
    dependsOn: ['base'],
  },
  {
    id: 'm8',
    keyword: 'WORKDIR',
    args: '/app',
    stage: 'runtime',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
  {
    id: 'm9',
    keyword: 'COPY',
    args: '--from=builder /build/dist ./dist',
    stage: 'runtime',
    sizeDeltaMB: 6,
    buildSec: 0.25,
    dependsOn: ['source'],
  },
  {
    id: 'm10',
    keyword: 'USER',
    args: 'node',
    stage: 'runtime',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
  {
    id: 'm11',
    keyword: 'CMD',
    args: '["node", "dist/server.js"]',
    stage: 'runtime',
    sizeDeltaMB: 0,
    buildSec: 0.05,
    dependsOn: ['none'],
  },
];

export function analyzeDockerfile(
  instructions: DockerfileInstruction[],
  trigger: RebuildTrigger
): DockerfileAnalysis {
  const stageInvalidated: Record<string, boolean> = {};
  const stageSizes: Record<string, number> = {};
  let lastStage = 'single';

  const layers: AnalyzedLayer[] = instructions.map((inst) => {
    lastStage = inst.stage;
    const prevStageInvalid = Boolean(stageInvalidated[inst.stage]);
    const directHit = trigger !== 'none' && inst.dependsOn.includes(trigger);
    const isRebuilt = prevStageInvalid || directHit;

    if (isRebuilt) {
      stageInvalidated[inst.stage] = true;
    }

    const nextStageSize = Number(((stageSizes[inst.stage] ?? 0) + inst.sizeDeltaMB).toFixed(1));
    stageSizes[inst.stage] = nextStageSize;

    let reason = 'Layer digest matched BuildKit cache';
    if (directHit) {
      reason =
        trigger === 'source'
          ? 'Source file checksum changed — cache busted here'
          : trigger === 'deps'
            ? 'Dependency manifest changed — reinstalling packages'
            : 'Base image digest updated — rebuilding entire stage';
    } else if (prevStageInvalid) {
      reason = 'Cascaded invalidation because an earlier layer in this stage changed';
    }

    return {
      instruction: inst,
      cacheStatus: isRebuilt ? 'REBUILT' : 'CACHED',
      effectiveSec: isRebuilt ? inst.buildSec : 0.05,
      cumulativeSizeMB: nextStageSize,
      reason,
    };
  });

  const totalBuildSec = Number(
    layers.reduce((sum, l) => sum + l.effectiveSec, 0).toFixed(2)
  );
  const finalImageSizeMB = Number((stageSizes[lastStage] ?? 0).toFixed(1));
  const cachedCount = layers.filter((l) => l.cacheStatus === 'CACHED').length;
  const rebuiltCount = layers.length - cachedCount;

  // Audit findings based on official Docker best practices
  const findings: DockerfileAnalysis['findings'] = [];
  const hasLatestTag = instructions.some(
    (i) => i.keyword === 'FROM' && (i.args.includes(':latest') || !i.args.includes(':'))
  );
  findings.push(
    hasLatestTag
      ? {
          severity: 'warn',
          title: 'Unpinned base image tag',
          detail: 'Avoid :latest; pin an explicit version like node:22-alpine for reproducible builds.',
        }
      : {
          severity: 'pass',
          title: 'Pinned base image version',
          detail: 'Explicit version tags keep builds deterministic across CI and local machines.',
        }
  );

  const hasNonRoot = instructions.some(
    (i) => i.keyword === 'USER' && !i.args.trim().startsWith('root') && i.args.trim() !== '0'
  );
  findings.push(
    hasNonRoot
      ? {
          severity: 'pass',
          title: 'Non-root runtime user',
          detail: 'Running as USER node limits blast radius if the application process is compromised.',
        }
      : {
          severity: 'warn',
          title: 'Container runs as root (UID 0)',
          detail: 'Add USER node (or a dedicated UID) before CMD to enforce least privilege.',
        }
  );

  const stages = new Set(instructions.map((i) => i.stage));
  findings.push(
    stages.size > 1
      ? {
          severity: 'pass',
          title: 'Multi-stage artifact isolation',
          detail: 'Build tools and devDependencies stay in the builder stage and never ship to production.',
        }
      : {
          severity: 'warn',
          title: 'Single-stage build ships build tools',
          detail: 'Split into builder and runtime stages to discard devDependencies and compilers.',
        }
  );

  const copyAllIdx = instructions.findIndex((i) => i.keyword === 'COPY' && i.args.trim() === '. .');
  const installIdx = instructions.findIndex(
    (i) => i.keyword === 'RUN' && (i.args.includes('npm install') || i.args.includes('npm ci'))
  );
  if (copyAllIdx !== -1 && installIdx !== -1 && copyAllIdx < installIdx) {
    findings.push({
      severity: 'warn',
      title: 'COPY . . placed before dependency install',
      detail: 'Any single source edit invalidates npm install. Copy package*.json first to preserve cache.',
    });
  } else {
    findings.push({
      severity: 'pass',
      title: 'Cache-friendly layer ordering',
      detail: 'Dependency manifests are copied before source code so routine edits stay under 5 seconds.',
    });
  }

  return {
    layers,
    totalBuildSec,
    finalImageSizeMB,
    cachedCount,
    rebuiltCount,
    findings,
  };
}
