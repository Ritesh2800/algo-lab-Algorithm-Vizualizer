export type TopicId =
  | 'searching'
  | 'sorting'
  | 'linked-lists'
  | 'stacks'
  | 'queues'
  | 'recursion'
  | 'garbage-collection';

export type OperationType = 'compare' | 'swap' | 'settled' | 'done';

export type ElementRole = 'default' | 'compare' | 'swap' | 'settled' | 'pivot' | 'eliminated';

export type PointerRole = 'check' | 'swap' | 'settled' | 'pivot' | 'neutral';

export interface TopicMeta {
  id: TopicId;
  label: string;
  sourceLabel: string;
}

export interface PointerTag {
  name: string;
  index: number;
  role: PointerRole;
}

export interface BracketRegion {
  start: number;
  end: number;
  label: string;
  role: PointerRole | 'muted';
}

export interface ArrayItem {
  id: string;
  value: number | string;
  state: ElementRole;
  subValue?: string;
}

export interface ArrayBarsVisual {
  type: 'array-bars';
  items: ArrayItem[];
  pointers: PointerTag[];
  brackets?: BracketRegion[];
  targetBanner?: string;
  passLabel?: string;
  sentinelIndex?: number;
  linkSpan?: [number, number];
}

export interface MultiArrayRow {
  id: string;
  title: string;
  subtitle?: string;
  items: ArrayItem[];
  pointers: PointerTag[];
  brackets?: BracketRegion[];
  showEndSlot?: boolean;
  endLabel?: string;
}

export interface BucketSlot {
  id: string;
  label: string;
  items: (string | number)[];
  active?: boolean;
  role?: 'check' | 'swap' | 'settled';
}

export interface IndexLinkRow {
  index: number;
  data: string;
  link: number;
  active?: boolean;
  visited?: boolean;
}

export interface MultiArrayVisual {
  type: 'multi-array';
  rows: MultiArrayRow[];
  buckets?: BucketSlot[];
  activeDigitLabel?: string;
  indexTable?: IndexLinkRow[];
  headIndex?: number;
}

export interface NodeField {
  key: string;
  value: string;
}

export interface LLNode {
  id: string;
  posLabel?: string;
  addr: string;
  fields: NodeField[];
  state: 'default' | 'compare' | 'swap' | 'settled' | 'pivot' | 'freed' | 'new';
  deleted?: boolean;
}

export interface LLPointer {
  name: string;
  nodeId: string | null;
  role: PointerRole;
  note?: string;
}

export interface LLBypass {
  fromNodeId: string;
  toNodeId: string | null;
  label?: string;
  role: 'swap' | 'check' | 'settled';
}

export interface LinkedListChain {
  id: string;
  title: string;
  subtitle?: string;
  nodes: LLNode[];
  pointers: LLPointer[];
  bypasses?: LLBypass[];
  isCircular?: boolean;
  isDoubly?: boolean;
  endsWithSentinel?: boolean;
}

export interface GLLNode {
  id: string;
  flag: 0 | 1 | 2;
  valOrPtr: string;
  exp: string;
  linkLabel: string;
  state: 'default' | 'compare' | 'swap' | 'settled';
}

export interface GLLLevel {
  id: string;
  title: string;
  nodes: GLLNode[];
}

export interface LinkedListVisual {
  type: 'linked-list';
  chains: LinkedListChain[];
  gllLevels?: GLLLevel[];
  summaryText?: string;
}

export interface StackSlot {
  id: string;
  indexLabel: string;
  value: string;
  state: 'default' | 'compare' | 'swap' | 'settled';
}

export interface ExprToken {
  id: string;
  text: string;
  state: 'default' | 'compare' | 'swap' | 'settled' | 'eliminated';
}

export interface StackExprVisual {
  type: 'stack-expr';
  mode: 'stack-array' | 'stack-linked' | 'expr-convert' | 'expr-eval';
  tokens?: ExprToken[];
  tokenIndex?: number;
  scanDir?: 'ltr' | 'rtl';
  stackTitle?: string;
  stackSlots: StackSlot[];
  topIndex: number;
  maxSize?: number;
  outputTokens?: string[];
  outputLabel?: string;
  auxBadges?: { label: string; value: string; role?: PointerRole }[];
  aluBox?: { left: string; op: string; right: string; result: string } | null;
  statusBanner?: { text: string; role: 'check' | 'swap' | 'settled' | 'error' };
}

export interface QueueSlot {
  index: number;
  value: string | null;
  state: 'default' | 'compare' | 'swap' | 'settled' | 'wasted' | 'reserved';
}

export interface JobLane {
  id: string;
  title: string;
  items: { id: string; name: string; state: 'default' | 'compare' | 'swap' | 'settled' }[];
  active?: boolean;
}

export interface QueueVisual {
  type: 'queue';
  variant: 'linear' | 'circular' | 'linked' | 'deque' | 'job-scheduling';
  capacity?: number;
  slots?: QueueSlot[];
  front?: number;
  rear?: number;
  dequeItems?: { id: string; value: string; state: 'default' | 'compare' | 'swap' | 'settled' }[];
  linkedChain?: LinkedListChain;
  jobLanes?: JobLane[];
  statusBanner?: { text: string; role: 'check' | 'swap' | 'settled' | 'error' };
}

export interface CallFrame {
  id: string;
  label: string;
  argText: string;
  waitingText?: string;
  returnValue?: string;
  state: 'active' | 'waiting' | 'returning' | 'base';
}

export interface TreeVisualNode {
  id: string;
  label: string;
  sublabel?: string;
  parentId: string | null;
  state: 'default' | 'compare' | 'swap' | 'settled' | 'eliminated';
}

export interface TreeCallVisual {
  type: 'tree-call';
  variant: 'call-stack' | 'recursion-tree' | 'merge-tree';
  frames: CallFrame[];
  treeNodes?: TreeVisualNode[];
  arrayPreview?: ArrayItem[];
  arrayPointers?: PointerTag[];
  arrayBrackets?: BracketRegion[];
}

export interface HeapGraphNode {
  id: string;
  label: string;
  addr: string;
  x: number;
  y: number;
  marked: boolean;
  freed: boolean;
  state: 'default' | 'compare' | 'swap' | 'settled' | 'orphaned';
}

export interface HeapGraphEdge {
  from: string;
  to: string;
  broken?: boolean;
  active?: boolean;
}

export interface GraphGCVisual {
  type: 'graph-gc';
  objects: HeapGraphNode[];
  edges: HeapGraphEdge[];
  rootTargetId: string | null;
  freeList: string[];
  phaseLabel: string;
}

export type VisualState =
  | ArrayBarsVisual
  | MultiArrayVisual
  | LinkedListVisual
  | StackExprVisual
  | QueueVisual
  | TreeCallVisual
  | GraphGCVisual;

export interface StepSnapshot {
  stepIndex: number;
  op: OperationType;
  pseudoLine: number;
  cppLine: number;
  textLine?: number;
  explanation: string;
  watch: Record<string, string | number>;
  visual: VisualState;
}

export interface AlgorithmPreset {
  id: string;
  label: string;
}

export interface AlgorithmDefinition {
  id: string;
  topic: TopicId;
  name: string;
  sourceRef: string;
  wasPlainEnglish?: boolean;
  textCode?: string[];
  pseudocode: string[];
  cppCode: string[];
  presets: AlgorithmPreset[];
  buildSteps: (presetId: string) => StepSnapshot[];
}
