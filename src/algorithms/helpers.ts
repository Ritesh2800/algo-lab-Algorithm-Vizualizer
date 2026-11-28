import type {
  ArrayItem,
  BracketRegion,
  ElementRole,
  OperationType,
  PointerTag,
  StepSnapshot,
  VisualState,
} from '../types/algorithm';

export interface TrackedNum {
  id: string;
  value: number;
}

export function makeTrackedArray(values: number[], prefix = 'bar'): TrackedNum[] {
  return values.map((value, idx) => ({ id: `${prefix}-${idx}`, value }));
}

export function toArrayItems(
  arr: TrackedNum[],
  overrides: Record<number, ElementRole> = {},
  defaultState: ElementRole = 'default',
): ArrayItem[] {
  return arr.map((item, idx) => ({
    id: item.id,
    value: item.value,
    state: overrides[idx] ?? defaultState,
  }));
}

export function makeBarStep(
  steps: StepSnapshot[],
  params: {
    op: OperationType;
    pseudoLine: number;
    cppLine: number;
    textLine?: number;
    explanation: string;
    watch: Record<string, string | number>;
    arr: TrackedNum[];
    states?: Record<number, ElementRole>;
    defaultState?: ElementRole;
    pointers?: PointerTag[];
    brackets?: BracketRegion[];
    targetBanner?: string;
    passLabel?: string;
    sentinelIndex?: number;
    linkSpan?: [number, number];
  },
): void {
  const visual: VisualState = {
    type: 'array-bars',
    items: toArrayItems(params.arr, params.states, params.defaultState),
    pointers: params.pointers ?? [],
    brackets: params.brackets,
    targetBanner: params.targetBanner,
    passLabel: params.passLabel,
    sentinelIndex: params.sentinelIndex,
    linkSpan: params.linkSpan,
  };
  steps.push({
    stepIndex: steps.length,
    op: params.op,
    pseudoLine: params.pseudoLine,
    cppLine: params.cppLine,
    ...(params.textLine !== undefined ? { textLine: params.textLine } : {}),
    explanation: params.explanation,
    watch: { ...params.watch },
    visual,
  });
}

export function pushStep(
  steps: StepSnapshot[],
  op: OperationType,
  pseudoLine: number,
  cppLine: number,
  explanation: string,
  watch: Record<string, string | number>,
  visual: VisualState,
  textLine?: number,
): void {
  steps.push({
    stepIndex: steps.length,
    op,
    pseudoLine,
    cppLine,
    ...(textLine !== undefined ? { textLine } : {}),
    explanation,
    watch: { ...watch },
    visual,
  });
}
