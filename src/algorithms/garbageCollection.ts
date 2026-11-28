import type { AlgorithmDefinition, HeapGraphEdge, HeapGraphNode, StepSnapshot } from '../types/algorithm';
import { pushStep } from './helpers';

export const GC_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'gc-memory-leak',
    topic: 'garbage-collection',
    name: 'Memory Leak (Orphaned Node)',
    sourceRef: 'PDF 1 • §6.2 p.28',
    wasPlainEnglish: true,
    textCode: [
      'Suppose a list has objects Obj1 → Obj2 → Obj3.',
      'Programmer executes: obj1.next = obj2.next;',
      'Obj1 now points directly to Obj3; no way to reference Obj2.',
      'Obj2 becomes garbage (unreachable, orphaned object).',
      'Without garbage collection this is a memory leak (cannot be used or reallocated).',
    ],
    pseudocode: [],
    cppCode: [
      'void demonstrateLeak(Obj* obj1, Obj* obj2) {',
      '  // Before: obj1 -> obj2 -> obj3',
      '  obj1->next = obj2->next;',
      '  // Forgot delete obj2 -> unreachable memory leak!',
      '}',
    ],
    presets: [{ id: 'slide', label: 'obj1.next = obj2.next (p.28)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];

      const baseNodes = (obj2Orphan: boolean): HeapGraphNode[] => [
        { id: 'o1', label: 'Obj1', addr: '@100', x: 155, y: 70, marked: true, freed: false, state: 'settled' },
        { id: 'o2', label: 'Obj2', addr: '@200', x: 300, y: 150, marked: !obj2Orphan, freed: false, state: obj2Orphan ? 'orphaned' : 'compare' },
        { id: 'o3', label: 'Obj3', addr: '@300', x: 445, y: 70, marked: true, freed: false, state: 'settled' },
      ];

      pushStep(
        steps,
        'compare',
        1,
        2,
        'Initial chain: root → Obj1 → Obj2 → Obj3 are all reachable.',
        { reachable: 'Obj1, Obj2, Obj3', leaked: 'none' },
        {
          type: 'graph-gc',
          phaseLabel: 'Before reassignment',
          rootTargetId: 'o1',
          freeList: [],
          objects: baseNodes(false),
          edges: [
            { from: 'o1', to: 'o2', active: true },
            { from: 'o2', to: 'o3', active: true },
          ],
        },
        1,
      );

      pushStep(
        steps,
        'swap',
        1,
        3,
        'Execute obj1.next = obj2.next: Obj1 now points directly to Obj3.',
        { 'obj1.next': '@300 (Obj3)', leaked: 'Obj2 (@200)' },
        {
          type: 'graph-gc',
          phaseLabel: 'Link bypassed without free()',
          rootTargetId: 'o1',
          freeList: [],
          objects: baseNodes(true),
          edges: [
            { from: 'o1', to: 'o3', active: true },
            { from: 'o1', to: 'o2', broken: true },
          ],
        },
        2,
      );

      pushStep(
        steps,
        'done',
        1,
        4,
        'Obj2 (@200) is unreachable garbage: without free() or GC it leaks heap memory.',
        { reachable: 'Obj1, Obj3', orphaned: 'Obj2 (@200)' },
        {
          type: 'graph-gc',
          phaseLabel: 'Memory Leak Detected',
          rootTargetId: 'o1',
          freeList: [],
          objects: baseNodes(true),
          edges: [{ from: 'o1', to: 'o3', active: true }],
        },
        5,
      );
      return steps;
    },
  },
  {
    id: 'gc-mark-sweep',
    topic: 'garbage-collection',
    name: 'Mark-and-Sweep GC',
    sourceRef: 'PDF 1 • §6.3 p.29–30',
    pseudocode: [
      'Mark(root):',
      '  if root != NULL and !root.marked:',
      '    root.marked = true',
      '    for each pointer p in root:',
      '      Mark(p)',
      'Sweep():',
      '  for each object O in heap:',
      '    if O.marked == false:',
      '      free O (return to free list)',
      '    else:',
      '      O.marked = false  // for next run',
    ],
    cppCode: [
      'void Mark(Obj* p) {',
      '  if (p == nullptr || p->marked) return;',
      '  p->marked = true;',
      '  for (Obj* q : p->refs) Mark(q);',
      '}',
      'void Sweep(vector<Obj*>& heap) {',
      '  for (Obj* O : heap) {',
      '    if (!O->marked) freeObj(O);',
      '    else O->marked = false;',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: '6 Heap Objects (Fig 6.2–6.4)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];
      const template: Omit<HeapGraphNode, 'marked' | 'freed' | 'state'>[] = [
        { id: 'A', label: 'Obj A', addr: '@100', x: 150, y: 60 },
        { id: 'B', label: 'Obj B', addr: '@200', x: 300, y: 60 },
        { id: 'C', label: 'Obj C', addr: '@300', x: 450, y: 60 },
        { id: 'D', label: 'Obj D', addr: '@400', x: 150, y: 165 },
        { id: 'E', label: 'Obj E', addr: '@500', x: 300, y: 165 },
        { id: 'F', label: 'Obj F', addr: '@600', x: 450, y: 165 },
      ];
      const edges: HeapGraphEdge[] = [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'B', to: 'F' },
        { from: 'D', to: 'E' },
      ];

      const markedSet = new Set<string>();
      const freedSet = new Set<string>();
      const freeList: string[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        phaseLabel: string,
        activeId?: string,
      ) => {
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            phase: phaseLabel,
            marked: Array.from(markedSet).join(', ') || 'none',
            freeList: freeList.join(', ') || 'empty',
          },
          {
            type: 'graph-gc',
            phaseLabel,
            rootTargetId: 'A',
            freeList: [...freeList],
            objects: template.map((t) => {
              const isFreed = freedSet.has(t.id);
              const isMarked = markedSet.has(t.id);
              return {
                ...t,
                marked: isMarked,
                freed: isFreed,
                state: isFreed
                  ? 'orphaned'
                  : activeId === t.id
                    ? 'compare'
                    : isMarked
                      ? 'settled'
                      : 'default',
              };
            }),
            edges: edges
              .filter((e) => !freedSet.has(e.from) && !freedSet.has(e.to))
              .map((e) => ({ ...e, active: e.from === activeId || e.to === activeId })),
          },
        );
      };

      emit('compare', 1, 1, 'Before GC: all 6 heap objects start with marked = false.', 'Init (all marked = false)');

      for (const id of ['A', 'B', 'C', 'F']) {
        markedSet.add(id);
        emit(
          'settled',
          3,
          3,
          `Mark phase (DFS from root): visit ${id}, set ${id}.marked = true, and traverse outgoing refs.`,
          'Pass 1: Mark reachable',
          id,
        );
      }

      emit('compare', 6, 7, 'Mark phase complete: D and E remain marked = false (unreachable from root).', 'Pass 2: Begin Sweep');

      for (const id of ['D', 'E']) {
        freedSet.add(id);
        freeList.push(`Obj ${id}`);
        emit(
          'swap',
          9,
          8,
          `Sweep: ${id}.marked == false → free Obj ${id} and return it to the free list.`,
          'Pass 2: Sweep unmarked',
          id,
        );
      }

      markedSet.clear();
      emit('done', 11, 9, 'Sweep resets marked = false on kept objects (A, B, C, F) ready for next GC cycle.', 'Done (marks reset)');
      return steps;
    },
  },
];
