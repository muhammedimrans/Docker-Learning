export type Difficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export type AppView = 'learn' | 'lab' | 'practice' | 'cheatsheets';

export type ReadingMode = 'simple' | 'technical';

export type NodeKind =
  | 'cli'
  | 'daemon'
  | 'registry'
  | 'container'
  | 'image'
  | 'volume'
  | 'network'
  | 'kernel'
  | 'compose'
  | 'security'
  | 'runtime'
  | 'host';

export type NodeTone = 'stone' | 'blue' | 'amber' | 'violet' | 'sage' | 'coral';

export interface DiagramNode {
  id: string;
  label: string;
  sublabel?: string;
  kind: NodeKind;
  tone: NodeTone;
  /** Position on 0..1000 x 0..540 isometric canvas */
  x: number;
  y: number;
  badge?: string;
  active?: boolean;
  dimmed?: boolean;
  callout?: string;
  layers?: string[];
  loadPct?: number;
}

export type EdgeFlowType = 'command' | 'data' | 'kernel';

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label?: string;
  type: EdgeFlowType;
  dashed?: boolean;
  bidirectional?: boolean;
  animated?: boolean;
}

export interface StageMetric {
  label: string;
  value: string;
  highlight?: boolean;
}

export interface LessonStep {
  id: string;
  shortLabel: string;
  phase: 'Concept' | 'Architecture' | 'Command' | 'Internals' | 'Trade-off' | 'Best Practice' | 'Recap';
  title: string;
  paragraphs: string[];
  calloutTitle: string;
  calloutBody: string;
  calloutTone?: 'violet' | 'sage' | 'amber' | 'blue' | 'coral';
  command?: string;
  codeBlock?: {
    filename: string;
    language: 'dockerfile' | 'yaml' | 'bash';
    code: string;
  };
  whatChanged?: string[];
  metrics: StageMetric[];
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  /** Indexes into lesson.learningObjectives completed by reaching this step */
  unlocksObjectives: number[];
}

export interface Lesson {
  id: string;
  moduleId: string;
  lessonNumberInModule: number;
  title: string;
  subtitle: string;
  durationMin: number;
  difficulty: Difficulty;
  officialDocRef: string;
  learningObjectives: string[];
  steps: LessonStep[];
}

export interface CourseModule {
  id: string;
  index: string;
  title: string;
  folderColor: string;
  summary: string;
  difficulty: Difficulty;
  lessons: Lesson[];
}

export interface CheatsheetCommand {
  id: string;
  category:
    | 'Containers'
    | 'Images & BuildKit'
    | 'Volumes & Storage'
    | 'Networking'
    | 'Docker Compose'
    | 'Security & Internals';
  title: string;
  command: string;
  description: string;
  flags?: { flag: string; meaning: string }[];
  docRef: string;
}

export interface PracticeQuestion {
  id: string;
  moduleId: string;
  difficulty: Difficulty;
  type: 'multiple-choice' | 'command-drill' | 'bug-hunt';
  prompt: string;
  contextSnippet?: string;
  options?: string[];
  correctOptionIndex?: number;
  acceptedPatterns?: string[];
  sampleCommand?: string;
  explanation: string;
  docRef: string;
}

export interface SimulatedContainer {
  id: string;
  name: string;
  image: string;
  status: 'running' | 'paused' | 'created' | 'exited';
  ports: string[];
  volumes: string[];
  network: string;
  env: string[];
  memoryLimit?: string;
  memoryReservation?: string;
  cpuShares?: number;
  restartPolicy?: string;
  readOnly?: boolean;
  createdAt: string;
  logs: string[];
}

export interface SimulatedImage {
  repository: string;
  tag: string;
  id: string;
  sizeMB: number;
  layers: number;
}

export interface SimulatedVolume {
  name: string;
  driver: string;
  mountpoint: string;
}

export interface SimulatedNetwork {
  name: string;
  driver: 'bridge' | 'host' | 'none' | 'overlay' | 'macvlan' | 'ipvlan';
  subnet: string;
  custom: boolean;
}

export interface DockerEngineState {
  containers: SimulatedContainer[];
  images: SimulatedImage[];
  volumes: SimulatedVolume[];
  networks: SimulatedNetwork[];
  events: string[];
  lastEvent: string;
}

export interface TerminalEntry {
  id: string;
  command: string;
  output: string;
  isError?: boolean;
}

export interface DockerfileInstruction {
  id: string;
  keyword: 'FROM' | 'WORKDIR' | 'COPY' | 'RUN' | 'ENV' | 'EXPOSE' | 'USER' | 'HEALTHCHECK' | 'CMD';
  args: string;
  stage: string;
  sizeDeltaMB: number;
  buildSec: number;
  dependsOn: ('base' | 'deps' | 'source' | 'none')[];
}

export type RebuildTrigger = 'none' | 'source' | 'deps' | 'base';

export interface AnalyzedLayer {
  instruction: DockerfileInstruction;
  cacheStatus: 'CACHED' | 'REBUILT';
  effectiveSec: number;
  cumulativeSizeMB: number;
  reason: string;
}

export interface DockerfileAnalysis {
  layers: AnalyzedLayer[];
  totalBuildSec: number;
  finalImageSizeMB: number;
  cachedCount: number;
  rebuiltCount: number;
  findings: {
    severity: 'pass' | 'warn';
    title: string;
    detail: string;
  }[];
}
