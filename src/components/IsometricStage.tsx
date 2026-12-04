import React, { useMemo } from 'react';
import { Play, Pause, RotateCcw, Copy, Check, Terminal } from 'lucide-react';
import type { DiagramEdge, DiagramNode, EdgeFlowType, NodeTone, StageMetric } from '../types/course';

interface IsometricStageProps {
  metrics: StageMetric[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  command?: string;
  isPaused: boolean;
  replayKey: number;
  onTogglePause: () => void;
  onReplay: () => void;
  onTryInLab?: (cmd: string) => void;
  compact?: boolean;
}

const TONE_PALETTE: Record<
  NodeTone,
  { top: string; left: string; right: string; badgeBg: string; stroke: string }
> = {
  stone: {
    top: '#F5EFE6',
    left: '#E4DACB',
    right: '#D4C8B5',
    badgeBg: '#FAF6F0',
    stroke: '#1D1B18',
  },
  blue: {
    top: '#D4E9FC',
    left: '#A9D3F7',
    right: '#84BDEE',
    badgeBg: '#EBF5FE',
    stroke: '#1D1B18',
  },
  amber: {
    top: '#FAE0AC',
    left: '#F1C675',
    right: '#E0AE52',
    badgeBg: '#FEF3DB',
    stroke: '#1D1B18',
  },
  violet: {
    top: '#E3D7FA',
    left: '#C7B5F0',
    right: '#AF97E6',
    badgeBg: '#F3EEFD',
    stroke: '#1D1B18',
  },
  sage: {
    top: '#D1ECBE',
    left: '#B1DC94',
    right: '#93C773',
    badgeBg: '#EBF7E2',
    stroke: '#1D1B18',
  },
  coral: {
    top: '#FAD4D5',
    left: '#F2AEAF',
    right: '#E48B8E',
    badgeBg: '#FDECEC',
    stroke: '#1D1B18',
  },
};

const EDGE_COLORS: Record<EdgeFlowType, { stroke: string; packet: string }> = {
  command: { stroke: '#C25E28', packet: '#EA7C3B' },
  data: { stroke: '#2F7D4A', packet: '#4CAF6E' },
  kernel: { stroke: '#7C4DBC', packet: '#A074E0' },
};

function renderIsoNodeShape(node: DiagramNode) {
  const p = TONE_PALETTE[node.tone];

  // Isometric cylinder for volumes & databases
  if (node.kind === 'volume') {
    return (
      <g>
        <ellipse cx="0" cy="24" rx="46" ry="20" fill="rgba(29,27,24,0.11)" />
        <path
          d="M -42 -16 L -42 18 A 42 18 0 0 0 42 18 L 42 -16 Z"
          fill={p.left}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M 0 -16 L 0 36 A 42 18 0 0 0 42 18 L 42 -16 Z"
          fill={p.right}
          opacity="0.45"
        />
        <ellipse
          cx="0"
          cy="-16"
          rx="42"
          ry="18"
          fill={p.top}
          stroke={p.stroke}
          strokeWidth="1.8"
        />
        <ellipse
          cx="0"
          cy="-16"
          rx="22"
          ry="9"
          fill="none"
          stroke={p.stroke}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity="0.55"
        />
      </g>
    );
  }

  // Stacked isometric slabs for image layers
  if (node.kind === 'image') {
    const slabs = node.layers && node.layers.length > 0 ? node.layers.slice(0, 3) : ['app layer', 'deps layer', 'base OS'];
    return (
      <g>
        <polygon points="0,48 64,20 0,-8 -64,20" fill="rgba(29,27,24,0.10)" />
        {slabs.map((layerText, i) => {
          const idxFromBottom = slabs.length - 1 - i;
          const yOff = 18 - idxFromBottom * 16;
          return (
            <g key={`${node.id}-slab-${i}`} transform={`translate(0, ${yOff})`}>
              <polygon
                points="0,-24 56,0 0,24 -56,0"
                fill={i === 0 ? p.top : p.badgeBg}
                stroke={p.stroke}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon
                points="-56,0 0,24 0,34 -56,10"
                fill={p.left}
                stroke={p.stroke}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <polygon
                points="56,0 0,24 0,34 56,10"
                fill={p.right}
                stroke={p.stroke}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {i === 0 && (
                <text
                  x="0"
                  y="3"
                  textAnchor="middle"
                  className="font-mono"
                  fontSize="9.5"
                  fontWeight="600"
                  fill="#1D1B18"
                >
                  {layerText.length > 18 ? layerText.slice(0, 17) + '…' : layerText}
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  }

  // Isometric laptop workstation on stone pad for CLI / Host
  if (node.kind === 'cli' || node.kind === 'host') {
    return (
      <g>
        {/* Base drafting pad */}
        <polygon points="0,42 66,12 0,-18 -66,12" fill="rgba(29,27,24,0.10)" />
        <polygon
          points="0,-24 62,4 0,32 -62,4"
          fill={p.top}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="-62,4 0,32 0,42 -62,14"
          fill={p.left}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="62,4 0,32 0,42 62,14"
          fill={p.right}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Laptop keyboard base */}
        <polygon
          points="-4,-8 36,10 6,23 -34,5"
          fill="#FFFDF9"
          stroke={p.stroke}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Laptop screen */}
        <polygon
          points="-34,5 -4,-8 -4,-44 -34,-31"
          fill="#262320"
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <polygon
          points="-30,1 -8,-9 -8,-38 -30,-28"
          fill="#3C3732"
        />
        <line x1="-26" y1="-22" x2="-13" y2="-28" stroke="#9BD68B" strokeWidth="2" strokeLinecap="round" />
        <line x1="-26" y1="-15" x2="-16" y2="-20" stroke="#A9D3F7" strokeWidth="2" strokeLinecap="round" />
        <line x1="-26" y1="-8" x2="-19" y2="-11" stroke="#F7D89C" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
  }

  // Isometric shipping container box with vertical ribs for containers
  if (node.kind === 'container') {
    return (
      <g>
        <polygon points="0,46 64,18 0,-10 -64,18" fill="rgba(29,27,24,0.11)" />
        {/* Top face */}
        <polygon
          points="0,-38 56,-12 0,14 -56,-12"
          fill={p.top}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Left face */}
        <polygon
          points="-56,-12 0,14 0,40 -56,14"
          fill={p.left}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Right face */}
        <polygon
          points="56,-12 0,14 0,40 56,14"
          fill={p.right}
          stroke={p.stroke}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Subtle shipping container ribs on left face */}
        <line x1="-42" y1="-2" x2="-42" y2="17" stroke={p.stroke} strokeWidth="1.1" opacity="0.4" />
        <line x1="-28" y1="5" x2="-28" y2="24" stroke={p.stroke} strokeWidth="1.1" opacity="0.4" />
        <line x1="-14" y1="11" x2="-14" y2="30" stroke={p.stroke} strokeWidth="1.1" opacity="0.4" />
        {/* Subtle terminal glyphs on top face */}
        <polygon points="0,-24 22,-14 0,-4 -22,-14" fill="rgba(255,255,255,0.45)" stroke={p.stroke} strokeWidth="1" />
      </g>
    );
  }

  // Default isometric architectural hex prism (daemon, runtime, network, kernel, registry, compose, security)
  return (
    <g>
      <polygon points="0,44 60,18 0,-8 -60,18" fill="rgba(29,27,24,0.11)" />
      <polygon
        points="0,-34 54,-10 0,14 -54,-10"
        fill={p.top}
        stroke={p.stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points="-54,-10 0,14 0,36 -54,12"
        fill={p.left}
        stroke={p.stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <polygon
        points="54,-10 0,14 0,36 54,12"
        fill={p.right}
        stroke={p.stroke}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Clean geometric motif inside top face */}
      {node.kind === 'network' && (
        <g stroke={p.stroke} strokeWidth="1.3" fill="none" opacity="0.7">
          <ellipse cx="0" cy="-10" rx="18" ry="8" />
          <line x1="-18" y1="-10" x2="18" y2="-10" />
          <line x1="0" y1="-18" x2="0" y2="-2" />
        </g>
      )}
      {(node.kind === 'daemon' || node.kind === 'runtime') && (
        <g stroke={p.stroke} strokeWidth="1.3" fill="rgba(255,255,255,0.5)">
          <rect x="-15" y="-17" width="30" height="6" rx="2" />
          <rect x="-15" y="-8" width="30" height="6" rx="2" />
        </g>
      )}
      {node.kind === 'security' && (
        <path
          d="M 0 -22 L 14 -16 L 12 -3 L 0 3 L -12 -3 L -14 -16 Z"
          fill="rgba(255,255,255,0.55)"
          stroke={p.stroke}
          strokeWidth="1.4"
        />
      )}
      {node.kind === 'kernel' && (
        <g stroke={p.stroke} strokeWidth="1.3" fill="rgba(255,255,255,0.5)">
          <polygon points="0,-22 18,-14 0,-6 -18,-14" />
          <circle cx="0" cy="-14" r="3" fill={p.stroke} />
        </g>
      )}
      {(node.kind === 'registry' || node.kind === 'compose') && (
        <g stroke={p.stroke} strokeWidth="1.3" fill="rgba(255,255,255,0.55)">
          <rect x="-14" y="-18" width="12" height="10" rx="1.5" />
          <rect x="2" y="-18" width="12" height="10" rx="1.5" />
          <rect x="-6" y="-11" width="12" height="9" rx="1.5" />
        </g>
      )}
    </g>
  );
}

export const IsometricStage: React.FC<IsometricStageProps> = ({
  metrics,
  nodes,
  edges,
  command,
  isPaused,
  replayKey,
  onTogglePause,
  onReplay,
  onTryInLab,
  compact = false,
}) => {
  const [copied, setCopied] = React.useState(false);

  const nodeMap = useMemo(() => {
    const map = new Map<string, DiagramNode>();
    nodes.forEach((n) => map.set(n.id, n));
    return map;
  }, [nodes]);

  // Compute balanced SVG viewBox around nodes so 1-2 node stages stay large & crisp on desktop + mobile
  const viewBox = useMemo(() => {
    if (nodes.length === 0) return '0 0 1000 470';
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const n of nodes) {
      minX = Math.min(minX, n.x - 135);
      maxX = Math.max(maxX, n.x + 135);
      minY = Math.min(minY, n.y - 110);
      maxY = Math.max(maxY, n.y + 125);
    }
    const rawW = maxX - minX;
    const rawH = maxY - minY;
    const targetW = Math.max(rawW, 560);
    const targetH = Math.max(rawH, 320);
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    return `${Math.round(cx - targetW / 2)} ${Math.round(cy - targetH / 2)} ${Math.round(targetW)} ${Math.round(targetH)}`;
  }, [nodes]);

  const handleCopy = () => {
    if (!command) return;
    navigator.clipboard?.writeText(command).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="notebook-card rounded-2xl overflow-hidden flex flex-col">
      {/* Top Stage Telemetry Bar + Replay/Pause Controls */}
      <div className="px-3.5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {metrics.map((m) => (
            <div
              key={m.label}
              className={`px-2.5 py-1 rounded-lg border text-left ${
                m.highlight
                  ? 'border-[#5CA365] bg-[#EBF7E2] dark:bg-[#1D3422] dark:border-[#3F7A49]'
                  : 'border-[var(--border-hairline)] bg-[var(--bg-surface)]'
              }`}
            >
              <div className="text-[9.5px] font-mono tracking-wider text-[var(--text-muted)] whitespace-nowrap">
                {m.label}
              </div>
              <div className="text-[11px] font-mono font-semibold tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                {m.value}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onReplay}
            className="tactile-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Replay step animation"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Replay
          </button>
          <button
            type="button"
            onClick={onTogglePause}
            className="tactile-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-mono font-medium bg-[var(--bg-elevated)] text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={isPaused ? 'Resume animation' : 'Pause animation'}
          >
            {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {isPaused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>

      {/* Isometric Canvas Stage */}
      <div
        className={`iso-stage-bg relative w-full ${
          compact ? 'min-h-[320px]' : 'min-h-[340px] lg:min-h-[400px]'
        } flex items-center justify-center px-3 py-4`}
        data-testid="isometric-stage"
      >
        <svg
          key={replayKey}
          viewBox={viewBox}
          className="w-full h-auto max-h-[410px] select-none"
          role="img"
          aria-label="Interactive Docker isometric architecture diagram"
        >
          <defs>
            <marker
              id="arrow-command"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#C25E28" />
            </marker>
            <marker
              id="arrow-data"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#2F7D4A" />
            </marker>
            <marker
              id="arrow-kernel"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#7C4DBC" />
            </marker>
          </defs>

          {/* Animated Connections */}
          {edges.map((edge) => {
            const from = nodeMap.get(edge.from);
            const to = nodeMap.get(edge.to);
            if (!from || !to) return null;

            const colors = EDGE_COLORS[edge.type];
            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const dist = Math.hypot(dx, dy) || 1;
            const trim = 64;
            const x1 = from.x + (dx / dist) * trim;
            const y1 = from.y + (dy / dist) * trim;
            const x2 = to.x - (dx / dist) * trim;
            const y2 = to.y - (dy / dist) * trim;

            // Gentle architectural curve
            const mx = (x1 + x2) / 2;
            const my = (y1 + y2) / 2 + (Math.abs(dy) < 35 ? 26 : 0);
            const pathD = `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`;

            // Push edge label into open space away from node bottom cards
            const labelX = mx + (dy > 40 ? 22 : 0);
            const labelY = my + (dy > 40 ? -20 : Math.abs(dy) < 35 ? 16 : -14);
            const shortEdgeText =
              edge.label && edge.label.length > 26
                ? edge.label.slice(0, 25) + '…'
                : edge.label;

            return (
              <g key={edge.id}>
                <path
                  d={pathD}
                  fill="none"
                  stroke={colors.stroke}
                  strokeWidth={edge.dashed ? '1.8' : '2.2'}
                  strokeDasharray={edge.dashed ? '6 5' : edge.animated ? '8 8' : undefined}
                  className={
                    edge.animated && !edge.dashed
                      ? `animate-dash-flow ${isPaused ? 'animation-paused' : ''}`
                      : undefined
                  }
                  markerEnd={`url(#arrow-${edge.type})`}
                  markerStart={edge.bidirectional ? `url(#arrow-${edge.type})` : undefined}
                />

                {/* Moving pulse packet */}
                {edge.animated && !isPaused && (
                  <circle r="5" fill={colors.packet} stroke="#1D1B18" strokeWidth="1.4">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path={pathD} />
                  </circle>
                )}

                {shortEdgeText && (
                  <g transform={`translate(${labelX}, ${labelY})`}>
                    <rect
                      x={-(shortEdgeText.length * 3.5 + 10)}
                      y="-10"
                      width={shortEdgeText.length * 7.0 + 20}
                      height="20"
                      rx="6"
                      fill="var(--svg-card-bg)"
                      stroke="var(--svg-ink)"
                      strokeWidth="1.2"
                    />
                    <text
                      x="0"
                      y="3.5"
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="10.5"
                      fontWeight="500"
                      fill="var(--svg-text)"
                    >
                      {shortEdgeText}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Isometric Nodes */}
          {nodes.map((node) => {
            const p = TONE_PALETTE[node.tone];
            return (
              <g
                key={node.id}
                transform={`translate(${node.x}, ${node.y})`}
                opacity={node.dimmed ? 0.55 : 1}
              >
                {/* Active focus halo ring */}
                {node.active && (
                  <ellipse
                    cx="0"
                    cy="24"
                    rx="72"
                    ry="30"
                    fill="none"
                    stroke="#2F7D4A"
                    strokeWidth="1.6"
                    strokeDasharray="5 4"
                    opacity="0.65"
                  />
                )}

                {renderIsoNodeShape(node)}

                {/* Optional top callout banner */}
                {node.callout && (
                  <g transform="translate(0, -68)">
                    <rect
                      x={-(node.callout.length * 3.8 + 14)}
                      y="-13"
                      width={node.callout.length * 7.6 + 28}
                      height="24"
                      rx="11"
                      fill="var(--svg-card-bg)"
                      stroke="var(--svg-ink)"
                      strokeWidth="1.4"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="11"
                      fontWeight="600"
                      fill="var(--svg-text)"
                    >
                      {node.callout}
                    </text>
                  </g>
                )}

                {/* Optional compact badge */}
                {node.badge && !node.callout && (
                  <g transform="translate(0, -62)">
                    <rect
                      x={-(node.badge.length * 3.8 + 12)}
                      y="-11"
                      width={node.badge.length * 7.6 + 24}
                      height="21"
                      rx="5"
                      fill="var(--svg-card-bg)"
                      stroke="var(--svg-ink)"
                      strokeWidth="1.3"
                    />
                    <text
                      x="0"
                      y="3"
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="10"
                      fontWeight="700"
                      fill="var(--svg-text)"
                    >
                      {node.badge}
                    </text>
                  </g>
                )}

                {/* Optional CPU/Load meter */}
                {typeof node.loadPct === 'number' && (
                  <g transform="translate(0, -60)">
                    <rect
                      x="-44"
                      y="-11"
                      width="88"
                      height="20"
                      rx="6"
                      fill="var(--svg-card-bg)"
                      stroke="var(--svg-ink)"
                      strokeWidth="1.3"
                    />
                    <rect x="-36" y="-4" width="42" height="6" rx="3" fill="var(--border-hairline)" />
                    <rect
                      x="-36"
                      y="-4"
                      width={Math.max(4, Math.round((node.loadPct / 100) * 42))}
                      height="6"
                      rx="3"
                      fill={node.loadPct > 80 ? '#DC2626' : '#3E9A5C'}
                    />
                    <text
                      x="25"
                      y="3"
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="10"
                      fontWeight="600"
                      fill="var(--svg-text)"
                    >
                      {node.loadPct}%
                    </text>
                  </g>
                )}

                {/* Node Primary Label + Sublabel */}
                <g transform="translate(0, 62)">
                  <rect
                    x={-(Math.max(node.label.length, (node.sublabel?.length ?? 0) * 0.85) * 4.1 + 14)}
                    y="-12"
                    width={Math.max(node.label.length, (node.sublabel?.length ?? 0) * 0.85) * 8.2 + 28}
                    height={node.sublabel ? 38 : 24}
                    rx="8"
                    fill="var(--svg-card-bg)"
                    stroke="var(--svg-ink)"
                    strokeWidth="1.4"
                  />
                  <text
                    x="0"
                    y="3"
                    textAnchor="middle"
                    className="font-mono"
                    fontSize="12"
                    fontWeight="700"
                    fill="var(--svg-text)"
                  >
                    {node.label}
                  </text>
                  {node.sublabel && (
                    <text
                      x="0"
                      y="18"
                      textAnchor="middle"
                      className="font-mono"
                      fontSize="10"
                      fill="var(--svg-subtext)"
                    >
                      {node.sublabel}
                    </text>
                  )}
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Stage Footer: Legend + Official CLI Command Bar */}
      <div className="px-4 py-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-4 text-[11px] font-mono text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#EA7C3B] border border-[#1D1B18]" aria-hidden="true" />
            command / API
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4CAF6E] border border-[#1D1B18]" aria-hidden="true" />
            data / layers
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#A074E0] border border-[#1D1B18]" aria-hidden="true" />
            kernel / network
          </span>
        </div>

        {command && (
          <div className="flex items-center gap-2 max-w-full">
            <code className="px-2.5 py-1 rounded-md bg-[var(--bg-subtle)] text-[var(--text-primary)] text-xs font-mono truncate max-w-[360px]">
              $ {command}
            </code>
            <button
              type="button"
              onClick={handleCopy}
              className="px-2 py-1 rounded-md border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Copy Docker command"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {onTryInLab && (
              <button
                type="button"
                onClick={() => onTryInLab(command)}
                className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-xs font-mono text-[var(--text-primary)] bg-[var(--bg-surface)] transition-colors inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Terminal className="w-3.5 h-3.5" />
                Run in Lab
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
