import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Terminal, Layers, Play, RotateCcw, CheckCircle2, AlertTriangle } from 'lucide-react';
import type {
  DiagramEdge,
  DiagramNode,
  DockerEngineState,
  RebuildTrigger,
  TerminalEntry,
} from '../types/course';
import {
  createInitialEngineState,
  executeDockerCommand,
} from '../engine/dockerSimulator';
import {
  analyzeDockerfile,
  CACHED_SINGLE_STAGE_DOCKERFILE,
  MULTISTAGE_DOCKERFILE,
  UNOPTIMIZED_DOCKERFILE,
} from '../engine/dockerfileAnalyzer';
import { IsometricStage } from './IsometricStage';

interface SandboxLabViewProps {
  initialCommand?: string;
  onConsumeInitialCommand?: () => void;
}

const QUICK_COMMANDS = [
  { label: 'Run nginx', cmd: 'docker run -d -p 8081:80 --name edge-web --network app-net nginx:alpine' },
  { label: 'Pause Nginx', cmd: 'docker pause frontend-nginx' },
  { label: 'Diff Files', cmd: 'docker diff frontend-nginx' },
  { label: 'Save Image', cmd: 'docker save -o nginx.tar nginx:alpine' },
  { label: 'Events Log', cmd: 'docker events' },
  { label: 'Scout CVEs', cmd: 'docker scout cves nginx:alpine' },
  { label: 'Compose Up', cmd: 'docker compose up -d' },
  { label: 'Live Stats', cmd: 'docker stats' },
];

type LabSubTab = 'cli' | 'dockerfile';
type DockerfilePreset = 'unoptimized' | 'cached' | 'multistage';

export const SandboxLabView: React.FC<SandboxLabViewProps> = ({
  initialCommand,
  onConsumeInitialCommand,
}) => {
  const [subTab, setSubTab] = useState<LabSubTab>('cli');

  // CLI Sandbox state
  const [engine, setEngine] = useState<DockerEngineState>(() => createInitialEngineState());
  const [history, setHistory] = useState<TerminalEntry[]>([
    {
      id: 'welcome',
      command: 'docker ps',
      output: executeDockerCommand(createInitialEngineState(), 'docker ps').output,
    },
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [cmdCursor, setCmdCursor] = useState(-1);
  const [stagePaused, setStagePaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const logEndRef = useRef<HTMLDivElement>(null);

  // Dockerfile Lab state
  const [preset, setPreset] = useState<DockerfilePreset>('unoptimized');
  const [trigger, setTrigger] = useState<RebuildTrigger>('source');

  const runCommand = (raw: string) => {
    const cleaned = raw.trim();
    if (!cleaned) return;
    const res = executeDockerCommand(engine, cleaned);
    setEngine(res.nextState);
    setReplayKey((k) => k + 1);
    setCmdHistory((prev) => [cleaned, ...prev.slice(0, 29)]);
    setCmdCursor(-1);
    if (res.clearTerminal) {
      setHistory([]);
    } else {
      setHistory((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${prev.length}`,
          command: cleaned,
          output: res.output,
          isError: res.isError,
        },
      ]);
    }
    setCmdInput('');
  };

  useEffect(() => {
    if (initialCommand) {
      setSubTab('cli');
      runCommand(initialCommand);
      onConsumeInitialCommand?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialCommand]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  // Convert live Docker Engine state into IsometricStage nodes & edges
  const liveTopology = useMemo(() => {
    const nodes: DiagramNode[] = [
      {
        id: 'engine-daemon',
        label: 'dockerd',
        sublabel: `${engine.images.length} images · overlay2`,
        kind: 'daemon',
        tone: 'blue',
        x: 175,
        y: 255,
        active: true,
      },
      {
        id: 'engine-net',
        label: 'Bridge Networks',
        sublabel: engine.networks.filter((n) => n.driver === 'bridge').map((n) => n.name).join(', '),
        kind: 'network',
        tone: 'amber',
        x: 445,
        y: 255,
        active: true,
      },
    ];

    const edges: DiagramEdge[] = [
      {
        id: 'e-daemon-net',
        from: 'engine-daemon',
        to: 'engine-net',
        label: 'veth / DNS',
        type: 'command',
        animated: true,
      },
    ];

    const shownContainers = engine.containers.slice(0, 4);
    const coords =
      shownContainers.length === 1
        ? [{ x: 760, y: 245 }]
        : shownContainers.length === 2
          ? [
              { x: 760, y: 145 },
              { x: 760, y: 345 },
            ]
          : shownContainers.length === 3
            ? [
                { x: 745, y: 95 },
                { x: 875, y: 255 },
                { x: 745, y: 415 },
              ]
            : [
                { x: 700, y: 95 },
                { x: 920, y: 175 },
                { x: 700, y: 310 },
                { x: 920, y: 400 },
              ];

    shownContainers.forEach((c, idx) => {
      const nodeId = `cont-${c.id}`;
      const pos = coords[idx];
      const statusTag =
        c.status === 'running'
          ? 'UP'
          : c.status === 'paused'
            ? 'PAUSED'
            : c.status === 'created'
              ? 'CREATED'
              : 'EXITED';
      const tone =
        c.status === 'running'
          ? 'sage'
          : c.status === 'paused'
            ? 'amber'
            : c.status === 'created'
              ? 'stone'
              : 'coral';
      nodes.push({
        id: nodeId,
        label: c.name,
        sublabel: `${statusTag} · ${c.image}`,
        kind: 'container',
        tone,
        x: pos.x,
        y: pos.y,
        active: c.status === 'running' || c.status === 'paused',
        dimmed: c.status === 'exited' || c.status === 'created',
      });
      edges.push({
        id: `e-net-${c.id}`,
        from: 'engine-net',
        to: nodeId,
        label: c.ports[0] ? c.ports[0].split('/')[0] : c.network,
        type: c.status === 'running' ? 'data' : 'kernel',
        dashed: c.status !== 'running',
        animated: c.status === 'running',
      });
    });

    if (engine.volumes.length > 0) {
      nodes.push({
        id: 'engine-vols',
        label: `Volumes (${engine.volumes.length})`,
        sublabel: engine.volumes.slice(0, 2).map((v) => v.name).join(', '),
        kind: 'volume',
        tone: 'violet',
        x: 175,
        y: 425,
      });
      edges.push({
        id: 'e-daemon-vol',
        from: 'engine-daemon',
        to: 'engine-vols',
        label: 'local driver',
        type: 'data',
        dashed: true,
      });
    }

    const runningCount = engine.containers.filter((c) => c.status === 'running').length;
    const metrics = [
      { label: 'RUNNING', value: `${runningCount} / ${engine.containers.length}`, highlight: runningCount > 0 },
      { label: 'IMAGES', value: `${engine.images.length} cached` },
      { label: 'VOLUMES', value: `${engine.volumes.length} named` },
      { label: 'NETWORKS', value: `${engine.networks.length} active` },
    ];

    return { nodes, edges, metrics };
  }, [engine]);

  // Dockerfile Layer Lab analysis
  const activeInstructions = useMemo(() => {
    if (preset === 'unoptimized') return UNOPTIMIZED_DOCKERFILE;
    if (preset === 'cached') return CACHED_SINGLE_STAGE_DOCKERFILE;
    return MULTISTAGE_DOCKERFILE;
  }, [preset]);

  const analysis = useMemo(
    () => analyzeDockerfile(activeInstructions, trigger),
    [activeInstructions, trigger]
  );

  return (
    <main className="flex-1 min-w-0 p-4 lg:p-6 max-w-[1440px] mx-auto w-full flex flex-col gap-5">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[var(--text-muted)]">
            Interactive Engineering Sandbox
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Docker CLI & Layer Cache Lab
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Execute real Docker commands against a live topology or simulate BuildKit layer cache invalidation.
          </p>
        </div>

        {/* Clean Segmented Control */}
        <div
          role="tablist"
          aria-label="Sandbox Lab Modes"
          className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'cli'}
            onClick={() => setSubTab('cli')}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'cli'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            CLI Engine Sandbox
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'dockerfile'}
            onClick={() => setSubTab('dockerfile')}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === 'dockerfile'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Dockerfile Cache Lab
          </button>
        </div>
      </div>

      {subTab === 'cli' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,520px)_minmax(0,1fr)] gap-5 items-stretch">
          {/* Interactive Docker Terminal */}
          <section className="rounded-2xl overflow-hidden flex flex-col bg-[#191816] text-[#F2ECE4] border border-[#33302B]">
            <div className="px-4 py-3 border-b border-[#2F2C27] flex items-center justify-between gap-2 bg-[#211F1C]">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#E8DFD3]">
                <Terminal className="w-4 h-4 text-[#86EFAC]" />
                <span>docker-host — bash</span>
              </div>
              <button
                type="button"
                onClick={() => runCommand('reset')}
                className="inline-flex items-center gap-1 text-[11px] font-mono text-[#BDB4A8] hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                Reset Engine
              </button>
            </div>

            {/* Quick-try Command Buttons */}
            <div className="px-3.5 py-2.5 border-b border-[#2F2C27] flex flex-wrap gap-1.5 bg-[#1D1B18]">
              {QUICK_COMMANDS.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => runCommand(q.cmd)}
                  className="px-2.5 py-1 rounded-md text-[11px] font-mono bg-[#2A2723] hover:bg-[#38342E] text-[#E6DDD1] border border-[#3E3A33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + {q.label}
                </button>
              ))}
            </div>

            {/* Output Scrollback */}
            <div
              className="flex-1 p-4 font-mono text-xs leading-relaxed overflow-y-auto max-h-[420px] min-h-[300px] space-y-3"
              data-testid="terminal-output"
            >
              <div className="text-[#9E9589]">
                Type any Docker CLI command (e.g. <span className="text-[#A9D3F7]">docker run -d -p 9000:80 --name shop nginx:alpine</span>) or <span className="text-[#C8E6B0]">help</span>.
              </div>
              {history.map((entry) => (
                <div key={entry.id} className="space-y-1">
                  <div className="flex items-center gap-2 text-[#C8E6B0]">
                    <span className="select-none">$</span>
                    <span className="font-semibold break-all">{entry.command}</span>
                  </div>
                  {entry.output && (
                    <pre
                      className={`whitespace-pre-wrap break-words pl-4 ${
                        entry.isError ? 'text-[#FDA4AF]' : 'text-[#E6DDD1]'
                      }`}
                    >
                      {entry.output}
                    </pre>
                  )}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>

            {/* Command Input Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(cmdInput);
              }}
              className="px-3.5 py-3 border-t border-[#2F2C27] bg-[#211F1C] flex items-center gap-2"
            >
              <label htmlFor="docker-cli-input" className="sr-only">
                Docker CLI Command
              </label>
              <span className="font-mono text-xs font-bold text-[#86EFAC] select-none">$</span>
              <input
                id="docker-cli-input"
                type="text"
                value={cmdInput}
                onChange={(e) => setCmdInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && cmdHistory.length > 0) {
                    e.preventDefault();
                    const nextIdx = Math.min(cmdCursor + 1, cmdHistory.length - 1);
                    setCmdCursor(nextIdx);
                    setCmdInput(cmdHistory[nextIdx]);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextIdx = cmdCursor - 1;
                    setCmdCursor(nextIdx);
                    setCmdInput(nextIdx >= 0 ? cmdHistory[nextIdx] : '');
                  }
                }}
                placeholder="docker run -d -p 8081:80 --name api nginx:alpine"
                className="flex-1 bg-transparent text-xs font-mono text-white placeholder-[#7C756B] focus:outline-none"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg text-xs font-mono font-semibold bg-[#C8E6B0] hover:bg-[#B8DC9C] text-[#15431C] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Run
              </button>
            </form>
          </section>

          {/* Live Isometric Topology reflecting Terminal State */}
          <div className="flex flex-col gap-3 min-w-0">
            <IsometricStage
              metrics={liveTopology.metrics}
              nodes={liveTopology.nodes}
              edges={liveTopology.edges}
              isPaused={stagePaused}
              replayKey={replayKey}
              onTogglePause={() => setStagePaused((p) => !p)}
              onReplay={() => setReplayKey((k) => k + 1)}
              compact
            />

            <div className="notebook-card rounded-xl px-4 py-3 bg-[var(--bg-elevated)] flex items-center justify-between gap-3 text-xs font-mono">
              <span className="text-[var(--text-muted)]">Latest daemon event:</span>
              <span className="text-[var(--text-primary)] font-medium truncate">
                {engine.lastEvent}
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* Dockerfile Layer Cache & Multi-Stage Build Visualizer */
        <div className="flex flex-col gap-5">
          {/* Controls Strip */}
          <div className="notebook-card rounded-2xl p-4 bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold text-[var(--text-muted)] mr-1">
                Dockerfile strategy:
              </span>
              {(
                [
                  { id: 'unoptimized', label: '1. Naive Single-Stage' },
                  { id: 'cached', label: '2. Cache-Ordered' },
                  { id: 'multistage', label: '3. Multi-Stage Alpine' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setPreset(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    preset === item.id
                      ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border-[var(--border-ink)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-ink)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono font-semibold text-[var(--text-muted)] mr-1">
                Simulate edit:
              </span>
              {(
                [
                  { id: 'none', label: 'Warm Rebuild' },
                  { id: 'source', label: 'Edit src/app.ts' },
                  { id: 'deps', label: 'Edit package.json' },
                  { id: 'base', label: 'Update Base Image' },
                ] as const
              ).map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => setTrigger(ev.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    trigger === ev.id
                      ? 'bg-[var(--accent-amber)] text-[#3C2806] dark:text-[#FCE7B8] border-[var(--border-ink)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-ink)]'
                  }`}
                >
                  {ev.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Summary Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="notebook-card rounded-xl p-4 bg-[var(--bg-elevated)]">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">EST. REBUILD TIME</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {analysis.totalBuildSec}s
              </div>
            </div>
            <div className="notebook-card rounded-xl p-4 bg-[var(--bg-elevated)]">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">FINAL IMAGE SIZE</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[var(--text-primary)]">
                {analysis.finalImageSizeMB} MB
              </div>
            </div>
            <div className="notebook-card rounded-xl p-4 bg-[var(--bg-elevated)]">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">CACHED LAYERS</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#15803D] dark:text-[#86EFAC]">
                {analysis.cachedCount} / {analysis.layers.length}
              </div>
            </div>
            <div className="notebook-card rounded-xl p-4 bg-[var(--bg-elevated)]">
              <div className="text-[11px] font-mono text-[var(--text-muted)]">REBUILT LAYERS</div>
              <div className="mt-1 text-2xl font-mono font-bold tabular-nums text-[#C25E28] dark:text-[#FDBA74]">
                {analysis.rebuiltCount}
              </div>
            </div>
          </div>

          {/* Layer-by-Layer Execution Breakdown + Security Audit */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_340px] gap-5 items-start">
            <div className="notebook-card rounded-2xl overflow-hidden bg-[var(--bg-elevated)]">
              <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[var(--text-primary)]">
                  BuildKit Layer Execution Graph
                </span>
                <span className="text-[var(--text-muted)]">Top-to-bottom digest check</span>
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                {analysis.layers.map((layer, idx) => {
                  const isCached = layer.cacheStatus === 'CACHED';
                  return (
                    <div
                      key={layer.instruction.id}
                      className="px-4 py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-mono text-xs">
                          <span className="text-[var(--text-muted)] tabular-nums w-5 shrink-0">
                            L{idx + 1}
                          </span>
                          <span className="font-bold text-[#0284C7] dark:text-[#7DD3FC]">
                            {layer.instruction.keyword}
                          </span>
                          <span className="text-[var(--text-primary)] truncate">
                            {layer.instruction.args}
                          </span>
                        </div>
                        <div className="mt-0.5 pl-7 text-[11px] text-[var(--text-secondary)]">
                          {layer.reason}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 font-mono text-xs tabular-nums">
                        <span className="text-[var(--text-muted)]">
                          +{layer.instruction.sizeDeltaMB}MB
                        </span>
                        <span className="w-12 text-right text-[var(--text-primary)]">
                          {layer.effectiveSec}s
                        </span>
                        <span
                          className={`w-20 text-center py-0.5 rounded-md font-bold text-[11px] border ${
                            isCached
                              ? 'bg-[#EAF6E1] text-[#155E2A] border-[#9AD18B] dark:bg-[#1E3323] dark:text-[#86EFAC] dark:border-[#396742]'
                              : 'bg-[#FDECEC] text-[#9F1239] border-[#EEB0B2] dark:bg-[#3B1E21] dark:text-[#FDA4AF] dark:border-[#783A40]'
                          }`}
                        >
                          {layer.cacheStatus}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Official Docker Best Practices Audit */}
            <aside className="notebook-card rounded-2xl p-4 bg-[var(--bg-elevated)] space-y-3">
              <h2 className="text-xs font-mono font-bold text-[var(--text-primary)] pb-2 border-b border-[var(--border-hairline)]">
                Dockerfile Production Audit
              </h2>
              {analysis.findings.map((f) => (
                <div key={f.title} className="flex items-start gap-2.5">
                  {f.severity === 'pass' ? (
                    <CheckCircle2 className="w-4 h-4 text-[#15803D] dark:text-[#86EFAC] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[#C25E28] dark:text-[#FDBA74] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs font-semibold text-[var(--text-primary)]">{f.title}</div>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed mt-0.5">
                      {f.detail}
                    </p>
                  </div>
                </div>
              ))}
            </aside>
          </div>
        </div>
      )}
    </main>
  );
};
