import type { ElementRole, OperationType, PointerRole } from '../types/algorithm';

export const SPRING_FAST = {
  type: 'spring' as const,
  stiffness: 480,
  damping: 34,
  mass: 0.85,
};

export const SPRING_SLIDE = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 32,
  mass: 0.9,
};

export const OP_META: Record<
  OperationType,
  {
    label: string;
    symbol: string;
    color: string;
    bgSolid: string;
    borderSolid: string;
  }
> = {
  compare: {
    label: 'Compare',
    symbol: '◇',
    color: '#38d9ff',
    bgSolid: '#081f28',
    borderSolid: '#38d9ff',
  },
  swap: {
    label: 'Swap / Write',
    symbol: '⇄',
    color: '#ff5a1f',
    bgSolid: '#261007',
    borderSolid: '#ff5a1f',
  },
  settled: {
    label: 'Settled',
    symbol: '✓',
    color: '#5cffb1',
    bgSolid: '#072417',
    borderSolid: '#5cffb1',
  },
  done: {
    label: 'Done',
    symbol: '◎',
    color: '#ededed',
    bgSolid: '#17171a',
    borderSolid: '#ededed',
  },
};

export const ELEMENT_STYLES: Record<
  ElementRole,
  {
    bg: string;
    border: string;
    text: string;
    glyph: string;
    ariaState: string;
  }
> = {
  default: {
    bg: '#101013',
    border: '#242429',
    text: '#ededed',
    glyph: '',
    ariaState: 'idle',
  },
  compare: {
    bg: '#082029',
    border: '#38d9ff',
    text: '#38d9ff',
    glyph: '◇',
    ariaState: 'checking',
  },
  swap: {
    bg: '#281108',
    border: '#ff5a1f',
    text: '#ff5a1f',
    glyph: '⇄',
    ariaState: 'swapping',
  },
  settled: {
    bg: '#082417',
    border: '#5cffb1',
    text: '#5cffb1',
    glyph: '✓',
    ariaState: 'settled',
  },
  pivot: {
    bg: '#1c1c21',
    border: '#ffffff',
    text: '#ffffff',
    glyph: '◆',
    ariaState: 'pivot',
  },
  eliminated: {
    bg: '#09090b',
    border: '#1c1c20',
    text: '#8b8b93',
    glyph: '×',
    ariaState: 'eliminated',
  },
};

export const POINTER_STYLES: Record<
  PointerRole,
  {
    bg: string;
    border: string;
    text: string;
  }
> = {
  check: {
    bg: '#082029',
    border: '#38d9ff',
    text: '#38d9ff',
  },
  swap: {
    bg: '#281108',
    border: '#ff5a1f',
    text: '#ff5a1f',
  },
  settled: {
    bg: '#082417',
    border: '#5cffb1',
    text: '#5cffb1',
  },
  pivot: {
    bg: '#ededed',
    border: '#ffffff',
    text: '#070708',
  },
  neutral: {
    bg: '#141418',
    border: '#323238',
    text: '#ededed',
  },
};
