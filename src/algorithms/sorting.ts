import type {
  AlgorithmDefinition,
  BucketSlot,
  ElementRole,
  StepSnapshot,
  TreeVisualNode,
} from '../types/algorithm';
import {
  makeBarStep,
  makeTrackedArray,
  pushStep,
  toArrayItems,
  type TrackedNum,
} from './helpers';

export const SORTING_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'bubble-sort',
    topic: 'sorting',
    name: 'Bubble Sort',
    sourceRef: 'PDF 2 • p.39–48',
    pseudocode: [
      'Algorithm bubble()',
      '{',
      '  for i =0 to n-1',
      '  {',
      '    for j=0 to n-i-1',
      '    {',
      '      if a[j]>a[j+1]',
      '      {',
      '        swap(a[j],a[j+1])',
      '      }',
      '    }',
      '  }',
      '  display(a,n);',
      '}',
    ],
    cppCode: [
      'void bubble(int a[], int n) {',
      '  for (int i = 0; i < n - 1; i++) {',
      '    for (int j = 0; j < n - i - 1; j++) {',
      '      if (a[j] > a[j + 1]) {',
      '        swap(a[j], a[j + 1]);',
      '      }',
      '    }',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [77,42,35,12,101,5]' },
      { id: 'nearly', label: 'Nearly Sorted' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'nearly' ? [5, 12, 42, 35, 77, 101] : [77, 42, 35, 12, 101, 5];
      const arr = makeTrackedArray(initial, 'bub');
      const n = arr.length;
      const steps: StepSnapshot[] = [];

      const settledBrackets = (settledFrom: number) =>
        settledFrom < n
          ? [{ start: settledFrom, end: n - 1, label: 'settled ✓', role: 'settled' as const }]
          : [];

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 1,
        cppLine: 1,
        explanation: `Begin Bubble Sort on ${n} elements, bubbling the largest element rightward each pass.`,
        watch: { n, i: 0, j: 0, swaps: 0 },
        arr,
      });

      let swaps = 0;
      for (let i = 0; i < n - 1; i++) {
        const settledFrom = n - i;
        for (let j = 0; j < n - i - 1; j++) {
          const cmpStates: Record<number, ElementRole> = { [j]: 'compare', [j + 1]: 'compare' };
          for (let s = settledFrom; s < n; s++) cmpStates[s] = 'settled';

          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 7,
            cppLine: 4,
            explanation: `Pass ${i + 1}: compare adjacent pair a[${j}] (${arr[j].value}) and a[${j + 1}] (${arr[j + 1].value}).`,
            watch: { pass: i + 1, i, j, 'a[j]': arr[j].value, 'a[j+1]': arr[j + 1].value, swaps },
            arr,
            states: cmpStates,
            pointers: [
              { name: 'j', index: j, role: 'check' },
              { name: 'j+1', index: j + 1, role: 'check' },
            ],
            brackets: settledBrackets(settledFrom),
            passLabel: `Pass ${i + 1} of ${n - 1}`,
          });

          if (arr[j].value > arr[j + 1].value) {
            [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
            swaps += 1;
            const swStates: Record<number, ElementRole> = { [j]: 'swap', [j + 1]: 'swap' };
            for (let s = settledFrom; s < n; s++) swStates[s] = 'settled';

            makeBarStep(steps, {
              op: 'swap',
              pseudoLine: 9,
              cppLine: 5,
              explanation: `Swap ${arr[j + 1].value} and ${arr[j].value} so the larger value moves right.`,
              watch: { pass: i + 1, i, j, 'a[j]': arr[j].value, 'a[j+1]': arr[j + 1].value, swaps },
              arr,
              states: swStates,
              pointers: [
                { name: 'j', index: j, role: 'swap' },
                { name: 'j+1', index: j + 1, role: 'swap' },
              ],
              brackets: settledBrackets(settledFrom),
              passLabel: `Pass ${i + 1} of ${n - 1}`,
            });
          }
        }

        const endPassStates: Record<number, ElementRole> = {};
        for (let s = n - 1 - i; s < n; s++) endPassStates[s] = 'settled';
        makeBarStep(steps, {
          op: 'settled',
          pseudoLine: 3,
          cppLine: 2,
          explanation: `End of pass ${i + 1}: ${arr[n - 1 - i].value} is now settled at index ${n - 1 - i}.`,
          watch: { pass: i + 1, settledIdx: n - 1 - i, swaps },
          arr,
          states: endPassStates,
          brackets: settledBrackets(n - 1 - i),
          passLabel: `Pass ${i + 1} settled`,
        });
      }

      const doneStates: Record<number, ElementRole> = {};
      for (let k = 0; k < n; k++) doneStates[k] = 'settled';
      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 13,
        cppLine: 9,
        explanation: `Bubble Sort finished in ${swaps} swaps; all ${n} elements are sorted.`,
        watch: { n, swaps, status: 'sorted' },
        arr,
        states: doneStates,
        brackets: [{ start: 0, end: n - 1, label: 'sorted ✓', role: 'settled' }],
      });
      return steps;
    },
  },
  {
    id: 'selection-sort',
    topic: 'sorting',
    name: 'Selection Sort',
    sourceRef: 'PDF 2 • p.50–52',
    pseudocode: [
      'void selectionsort()',
      '{',
      '  for i = 0 to n-2',
      '  {',
      '    minpos = i;',
      '    for j = i+1 to n-1',
      '    {',
      '      if a[j] < a[minpos]',
      '      {',
      '        minpos = j;',
      '      }',
      '    }',
      '    if (minpos!=i )',
      '    {',
      '      temp = a[i];',
      '      a[i] = a[minpos];',
      '      a[minpos] = temp;',
      '    }',
      '  }',
      '}',
    ],
    cppCode: [
      'void selectionsort(int a[], int n) {',
      '  for (int i = 0; i < n - 1; i++) {',
      '    int minpos = i;',
      '    for (int j = i + 1; j < n; j++) {',
      '      if (a[j] < a[minpos])',
      '        minpos = j;',
      '    }',
      '    if (minpos != i) {',
      '      int temp = a[i];',
      '      a[i] = a[minpos];',
      '      a[minpos] = temp;',
      '    }',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [8,4,6,9,2,3,1]' },
      { id: 'rev', label: 'Reversed [9,7,5,3,1]' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'rev' ? [9, 7, 5, 3, 1] : [8, 4, 6, 9, 2, 3, 1];
      const arr = makeTrackedArray(initial, 'sel');
      const n = arr.length;
      const steps: StepSnapshot[] = [];

      const makeStates = (sortedEnd: number, minpos: number, j?: number) => {
        const s: Record<number, ElementRole> = {};
        for (let k = 0; k < sortedEnd; k++) s[k] = 'settled';
        s[minpos] = 'pivot';
        if (j !== undefined && j !== minpos) s[j] = 'compare';
        return s;
      };

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 1,
        cppLine: 1,
        explanation: `Start Selection Sort on ${n} items, selecting the smallest unsorted item per pass.`,
        watch: { n, i: 0, minpos: 0, swaps: 0 },
        arr,
      });

      let swaps = 0;
      for (let i = 0; i < n - 1; i++) {
        let minpos = i;
        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 5,
          cppLine: 3,
          explanation: `Pass ${i + 1}: assume minimum is at minpos = ${i} (value ${arr[i].value}).`,
          watch: { i, minpos, 'a[minpos]': arr[minpos].value, swaps },
          arr,
          states: makeStates(i, minpos),
          pointers: [
            { name: 'i', index: i, role: 'neutral' },
            { name: 'minpos', index: minpos, role: 'pivot' },
          ],
          brackets: i > 0 ? [{ start: 0, end: i - 1, label: 'sorted ✓', role: 'settled' }] : [],
        });

        for (let j = i + 1; j < n; j++) {
          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 8,
            cppLine: 5,
            explanation: `Compare a[${j}] (${arr[j].value}) against current minimum a[${minpos}] (${arr[minpos].value}).`,
            watch: { i, j, minpos, 'a[j]': arr[j].value, 'a[minpos]': arr[minpos].value },
            arr,
            states: makeStates(i, minpos, j),
            pointers: [
              { name: 'i', index: i, role: 'neutral' },
              { name: 'minpos', index: minpos, role: 'pivot' },
              { name: 'j', index: j, role: 'check' },
            ],
            brackets: i > 0 ? [{ start: 0, end: i - 1, label: 'sorted ✓', role: 'settled' }] : [],
          });

          if (arr[j].value < arr[minpos].value) {
            minpos = j;
            makeBarStep(steps, {
              op: 'compare',
              pseudoLine: 10,
              cppLine: 6,
              explanation: `Found smaller value ${arr[minpos].value}; update minpos = ${minpos}.`,
              watch: { i, j, minpos, 'a[minpos]': arr[minpos].value },
              arr,
              states: makeStates(i, minpos),
              pointers: [
                { name: 'i', index: i, role: 'neutral' },
                { name: 'minpos', index: minpos, role: 'pivot' },
              ],
              brackets: i > 0 ? [{ start: 0, end: i - 1, label: 'sorted ✓', role: 'settled' }] : [],
            });
          }
        }

        if (minpos !== i) {
          [arr[i], arr[minpos]] = [arr[minpos], arr[i]];
          swaps += 1;
          const swStates: Record<number, ElementRole> = {};
          for (let k = 0; k < i; k++) swStates[k] = 'settled';
          swStates[i] = 'swap';
          swStates[minpos] = 'swap';

          makeBarStep(steps, {
            op: 'swap',
            pseudoLine: 16,
            cppLine: 10,
            explanation: `minpos (${minpos}) != i (${i}): swap a[${i}] with minimum a[${minpos}] (${arr[i].value}).`,
            watch: { i, minpos, swaps, 'a[i]': arr[i].value },
            arr,
            states: swStates,
            pointers: [
              { name: 'i', index: i, role: 'swap' },
              { name: 'minpos', index: minpos, role: 'swap' },
            ],
            brackets: i > 0 ? [{ start: 0, end: i - 1, label: 'sorted ✓', role: 'settled' }] : [],
          });
        }

        const settledStates: Record<number, ElementRole> = {};
        for (let k = 0; k <= i; k++) settledStates[k] = 'settled';
        makeBarStep(steps, {
          op: 'settled',
          pseudoLine: 3,
          cppLine: 2,
          explanation: `Index ${i} is settled with value ${arr[i].value}.`,
          watch: { i, settledValue: arr[i].value, swaps },
          arr,
          states: settledStates,
          brackets: [{ start: 0, end: i, label: 'sorted ✓', role: 'settled' }],
        });
      }

      const doneStates: Record<number, ElementRole> = {};
      for (let k = 0; k < n; k++) doneStates[k] = 'settled';
      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 20,
        cppLine: 14,
        explanation: `Selection Sort complete in ${swaps} swaps.`,
        watch: { n, swaps, status: 'sorted' },
        arr,
        states: doneStates,
        brackets: [{ start: 0, end: n - 1, label: 'sorted ✓', role: 'settled' }],
      });

      return steps;
    },
  },
  {
    id: 'insertion-sort',
    topic: 'sorting',
    name: 'Insertion Sort',
    sourceRef: 'PDF 2 • p.54–60',
    pseudocode: [
      'void insertionSort( arr[], n)',
      '{',
      '  for (i = 1; i < n; i++)',
      '  {',
      '    key = arr[i];',
      '    j = i-1;',
      '    while (j >= 0 && arr[j] > key)',
      '    {',
      '      arr[j+1] = arr[j];',
      '      j = j-1;',
      '    }',
      '    arr[j+1] = key;',
      '  }',
      '}',
    ],
    cppCode: [
      'void insertionSort(int arr[], int n) {',
      '  for (int i = 1; i < n; i++) {',
      '    int key = arr[i];',
      '    int j = i - 1;',
      '    while (j >= 0 && arr[j] > key) {',
      '      arr[j + 1] = arr[j];',
      '      j = j - 1;',
      '    }',
      '    arr[j + 1] = key;',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [5,2,4,6,1,3]' },
      { id: 'cards', label: 'Cards [6,10,24,36,12]' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'cards' ? [6, 10, 24, 36, 12] : [5, 2, 4, 6, 1, 3];
      const arr = makeTrackedArray(initial, 'ins');
      const n = arr.length;
      const steps: StepSnapshot[] = [];

      makeBarStep(steps, {
        op: 'settled',
        pseudoLine: 1,
        cppLine: 1,
        explanation: `Start Insertion Sort: index 0 (${arr[0].value}) forms the initial sorted prefix.`,
        watch: { n, i: 1, key: arr[1].value },
        arr,
        states: { 0: 'settled' },
        brackets: [{ start: 0, end: 0, label: 'sorted', role: 'settled' }],
      });

      for (let i = 1; i < n; i++) {
        const keyItem = arr[i];
        const key = keyItem.value;
        let j = i - 1;

        const pickStates: Record<number, ElementRole> = {};
        for (let k = 0; k < i; k++) pickStates[k] = 'settled';
        pickStates[i] = 'pivot';

        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 5,
          cppLine: 3,
          explanation: `Pass i = ${i}: pick key = arr[${i}] (${key}) and set j = ${j}.`,
          watch: { i, j, key, 'arr[j]': arr[j].value },
          arr,
          states: pickStates,
          pointers: [
            { name: 'j', index: j, role: 'check' },
            { name: 'i', index: i, role: 'pivot' },
          ],
          brackets: [
            { start: 0, end: i - 1, label: 'sorted prefix', role: 'settled' },
            { start: i, end: n - 1, label: 'unsorted', role: 'muted' },
          ],
        });

        while (j >= 0 && arr[j].value > key) {
          const cmpStates: Record<number, ElementRole> = {};
          for (let k = 0; k <= i; k++) cmpStates[k] = 'settled';
          cmpStates[j] = 'compare';
          cmpStates[j + 1] = 'pivot';

          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 7,
            cppLine: 5,
            explanation: `arr[${j}] (${arr[j].value}) > key (${key}), so shift ${arr[j].value} one step right.`,
            watch: { i, j, key, 'arr[j]': arr[j].value },
            arr,
            states: cmpStates,
            pointers: [
              { name: 'j', index: j, role: 'check' },
              { name: 'key', index: j + 1, role: 'pivot' },
            ],
            brackets: [{ start: 0, end: i, label: 'expanding sorted prefix', role: 'settled' }],
          });

          [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];

          const shStates: Record<number, ElementRole> = {};
          for (let k = 0; k <= i; k++) shStates[k] = 'settled';
          shStates[j + 1] = 'swap';
          shStates[j] = 'pivot';

          makeBarStep(steps, {
            op: 'swap',
            pseudoLine: 9,
            cppLine: 6,
            explanation: `Shift ${arr[j + 1].value} to index ${j + 1} and decrement j to ${j - 1}.`,
            watch: { i, j: j - 1, key },
            arr,
            states: shStates,
            pointers: [
              { name: 'key', index: j, role: 'pivot' },
              { name: 'shifted', index: j + 1, role: 'swap' },
            ],
            brackets: [{ start: 0, end: i, label: 'expanding sorted prefix', role: 'settled' }],
          });

          j -= 1;
        }

        const placeStates: Record<number, ElementRole> = {};
        for (let k = 0; k <= i; k++) placeStates[k] = 'settled';

        makeBarStep(steps, {
          op: 'settled',
          pseudoLine: 12,
          cppLine: 9,
          explanation: `Insert key (${key}) at arr[${j + 1}]; indices 0..${i} are now sorted.`,
          watch: { i, j, key, placedAt: j + 1 },
          arr,
          states: placeStates,
          pointers: [{ name: 'j+1', index: j + 1, role: 'settled' }],
          brackets: [{ start: 0, end: i, label: 'sorted ✓', role: 'settled' }],
        });
      }

      const doneStates: Record<number, ElementRole> = {};
      for (let k = 0; k < n; k++) doneStates[k] = 'settled';
      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 14,
        cppLine: 11,
        explanation: `Insertion Sort complete: all ${n} items are sorted in place.`,
        watch: { n, status: 'sorted' },
        arr,
        states: doneStates,
        brackets: [{ start: 0, end: n - 1, label: 'sorted ✓', role: 'settled' }],
      });
      return steps;
    },
  },
  {
    id: 'shell-sort',
    topic: 'sorting',
    name: 'Shell Sort',
    sourceRef: 'PDF 2 • p.62',
    pseudocode: [
      'void shell_sort(int A[],int n)',
      '{',
      '  do',
      '  {',
      '    do',
      '    {',
      '      swapped=0;',
      '      for(i = 0; i < n- gap ; i++)',
      '        if(A[ i ] > A[ i + gap ])',
      '        {',
      '          swap();',
      '          swapped=1;',
      '        }',
      '    } while(swapped == 1);',
      '  } while((gap=gap/2) >= 1);',
      '}',
    ],
    cppCode: [
      'void shell_sort(int A[], int n) {',
      '  int gap = n / 2, swapped;',
      '  do {',
      '    do {',
      '      swapped = 0;',
      '      for (int i = 0; i < n - gap; i++) {',
      '        if (A[i] > A[i + gap]) {',
      '          swap(A[i], A[i + gap]);',
      '          swapped = 1;',
      '        }',
      '      }',
      '    } while (swapped == 1);',
      '  } while ((gap = gap / 2) >= 1);',
      '}',
    ],
    presets: [
      { id: 'std', label: '[35,12,14,9,15,45,32,5]' },
      { id: 'small', label: '[23,12,1,8,34,2]' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'small' ? [23, 12, 1, 8, 34, 2] : [35, 12, 14, 9, 15, 45, 32, 5];
      const arr = makeTrackedArray(initial, 'sh');
      const n = arr.length;
      const steps: StepSnapshot[] = [];
      let gap = Math.floor(n / 2);

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 3,
        cppLine: 2,
        explanation: `Initialize Shell Sort with gap = ${n} / 2 = ${gap}.`,
        watch: { n, gap, swapped: 0 },
        arr,
      });

      do {
        let swapped = 0;
        do {
          swapped = 0;
          for (let i = 0; i < n - gap; i++) {
            makeBarStep(steps, {
              op: 'compare',
              pseudoLine: 9,
              cppLine: 7,
              explanation: `Gap ${gap}: compare A[${i}] (${arr[i].value}) and A[${i + gap}] (${arr[i + gap].value}).`,
              watch: { gap, i, 'i+gap': i + gap, swapped },
              arr,
              states: { [i]: 'compare', [i + gap]: 'compare' },
              pointers: [
                { name: 'i', index: i, role: 'check' },
                { name: 'i+gap', index: i + gap, role: 'check' },
              ],
              linkSpan: [i, i + gap],
            });

            if (arr[i].value > arr[i + gap].value) {
              [arr[i], arr[i + gap]] = [arr[i + gap], arr[i]];
              swapped = 1;
              makeBarStep(steps, {
                op: 'swap',
                pseudoLine: 11,
                cppLine: 8,
                explanation: `Swap A[${i}] and A[${i + gap}] across gap ${gap}; set swapped = 1.`,
                watch: { gap, i, 'i+gap': i + gap, swapped },
                arr,
                states: { [i]: 'swap', [i + gap]: 'swap' },
                pointers: [
                  { name: 'i', index: i, role: 'swap' },
                  { name: 'i+gap', index: i + gap, role: 'swap' },
                ],
                linkSpan: [i, i + gap],
              });
            }
          }
        } while (swapped === 1);

        gap = Math.floor(gap / 2);
        if (gap >= 1) {
          makeBarStep(steps, {
            op: 'settled',
            pseudoLine: 15,
            cppLine: 13,
            explanation: `Inner do-while exits (swapped == 0); halve gap to ${gap}.`,
            watch: { gap, swapped: 0 },
            arr,
          });
        }
      } while (gap >= 1);

      const doneStates: Record<number, ElementRole> = {};
      for (let k = 0; k < n; k++) doneStates[k] = 'settled';
      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 16,
        cppLine: 14,
        explanation: 'Gap reached 0: Shell Sort complete.',
        watch: { gap: 0, status: 'sorted' },
        arr,
        states: doneStates,
        brackets: [{ start: 0, end: n - 1, label: 'sorted ✓', role: 'settled' }],
      });
      return steps;
    },
  },
  {
    id: 'merge-step',
    topic: 'sorting',
    name: 'Merge (Two Halves)',
    sourceRef: 'PDF 2 • p.90 & Image 1',
    pseudocode: [
      'Algorithm Merge(low, mid, high)',
      '{',
      '  h := low; i := low; j := mid + 1;',
      '  while ((h <= mid) and (j <= high)) do',
      '  {',
      '    if (a[h] <= a[j]) then',
      '    {',
      '      b[i] := a[h];',
      '      h := h + 1;',
      '    }',
      '    else',
      '    {',
      '      b[i] := a[j];',
      '      j := j + 1;',
      '    }',
      '    i := i + 1;',
      '  }',
      '  if (h > mid) then for k := j to high do { b[i] := a[k]; i := i + 1; }',
      '  else for k := h to mid do { b[i] := a[k]; i := i + 1; }',
      '  for k := low to high do a[k] := b[k];',
      '}',
    ],
    cppCode: [
      'void merge(int a[], int low, int mid, int high) {',
      '  int h = low, i = low, j = mid + 1;',
      '  while (h <= mid && j <= high) {',
      '    if (a[h] <= a[j]) {',
      '      b[i++] = a[h++];',
      '    } else {',
      '      b[i++] = a[j++];',
      '    }',
      '  }',
      '  while (h <= mid) b[i++] = a[h++];',
      '  while (j <= high) b[i++] = a[j++];',
      '  for (int k = low; k <= high; k++) a[k] = b[k];',
      '}',
    ],
    presets: [
      { id: 'A', label: 'A: [7,14 | 3,12]' },
      { id: 'B', label: 'B: [9,11 | 2,6]' },
      { id: 'C', label: 'C: Final Merge (8)' },
      { id: 'D', label: 'D: Right Leftover' },
    ],
    buildSteps: (presetId) => {
      const cfg =
        presetId === 'B'
          ? { arr: [9, 11, 2, 6], mid: 1 }
          : presetId === 'C'
            ? { arr: [3, 7, 12, 14, 2, 6, 9, 11], mid: 3 }
            : presetId === 'D'
              ? { arr: [2, 5, 8, 12, 16], mid: 1 }
              : { arr: [7, 14, 3, 12], mid: 1 };

      const a = makeTrackedArray(cfg.arr, 'mg-a');
      const n = a.length;
      const low = 0;
      const mid = cfg.mid;
      const high = n - 1;
      const b: (number | '')[] = Array(n).fill('');
      const copied = new Set<number>();
      const steps: StepSnapshot[] = [];

      const pushMergeState = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        h: number,
        j: number,
        i: number,
        activeA: number[] = [],
        activeB: number[] = [],
        allSettled = false,
      ) => {
        const aStates: Record<number, ElementRole> = {};
        for (let idx = 0; idx < n; idx++) {
          if (allSettled) aStates[idx] = 'settled';
          else if (activeA.includes(idx)) aStates[idx] = 'compare';
          else if (copied.has(idx)) aStates[idx] = 'eliminated';
        }
        const bItems = b.map((val, idx) => ({
          id: `mg-b-${idx}`,
          value: val,
          state: (allSettled
            ? 'settled'
            : activeB.includes(idx)
              ? 'swap'
              : val !== ''
                ? 'settled'
                : 'default') as ElementRole,
        }));

        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { low, mid, high, h, j, i },
          {
            type: 'multi-array',
            rows: [
              {
                id: 'a',
                title: 'a (input)',
                items: toArrayItems(a, aStates),
                pointers: [
                  { name: 'h', index: h, role: 'check' },
                  { name: 'j', index: j, role: 'swap' },
                ],
                brackets: [
                  { start: low, end: mid, label: 'left sorted half', role: 'check' },
                  { start: mid + 1, end: high, label: 'right sorted half', role: 'swap' },
                ],
                showEndSlot: true,
                endLabel: 'end',
              },
              {
                id: 'b',
                title: 'b (helper)',
                items: bItems,
                pointers: [{ name: 'i', index: i, role: 'settled' }],
                showEndSlot: true,
                endLabel: 'end',
              },
            ],
          },
        );
      };

      let h = low;
      let i = low;
      let j = mid + 1;

      pushMergeState(
        'compare',
        3,
        2,
        `Initialize h = ${low} (left start), j = ${mid + 1} (right start), and i = ${low} (next slot in b).`,
        h,
        j,
        i,
      );

      while (h <= mid && j <= high) {
        pushMergeState(
          'compare',
          6,
          4,
          `while (h <= mid && j <= high): compare a[h=${h}] (${a[h].value}) with a[j=${j}] (${a[j].value}).`,
          h,
          j,
          i,
          [h, j],
        );

        if (a[h].value <= a[j].value) {
          b[i] = a[h].value;
          copied.add(h);
          pushMergeState(
            'swap',
            8,
            5,
            `Copy smaller left element a[${h}] (${a[h].value}) into b[${i}], then increment h and i.`,
            h + 1,
            j,
            i + 1,
            [],
            [i],
          );
          h += 1;
        } else {
          b[i] = a[j].value;
          copied.add(j);
          pushMergeState(
            'swap',
            13,
            7,
            `Else copy smaller right element a[${j}] (${a[j].value}) into b[${i}], then increment j and i.`,
            h,
            j + 1,
            i + 1,
            [],
            [i],
          );
          j += 1;
        }
        i += 1;
      }

      while (h <= mid) {
        b[i] = a[h].value;
        copied.add(h);
        pushMergeState(
          'swap',
          19,
          10,
          `Right half exhausted: copy remaining left item a[${h}] (${a[h].value}) into b[${i}].`,
          h + 1,
          j,
          i + 1,
          [h],
          [i],
        );
        h += 1;
        i += 1;
      }

      while (j <= high) {
        b[i] = a[j].value;
        copied.add(j);
        pushMergeState(
          'swap',
          18,
          11,
          `Left half exhausted: copy remaining right item a[${j}] (${a[j].value}) into b[${i}].`,
          h,
          j + 1,
          i + 1,
          [j],
          [i],
        );
        j += 1;
        i += 1;
      }

      for (let k = low; k <= high; k++) {
        a[k] = { id: `mg-a-res-${k}`, value: Number(b[k]) };
      }

      pushMergeState(
        'done',
        20,
        12,
        `Copy merged array b[${low}..${high}] back into a[${low}..${high}]; merge complete.`,
        h,
        j,
        i,
        [],
        [],
        true,
      );

      return steps;
    },
  },
  {
    id: 'merge-sort',
    topic: 'sorting',
    name: 'Merge Sort',
    sourceRef: 'PDF 2 • p.67–89',
    pseudocode: [
      'Algorithm MergeSort(low, high)',
      '{',
      '  if (low < high) then',
      '  {',
      '    mid := floor((low + high)/2);',
      '    MergeSort(low, mid);',
      '    MergeSort(mid + 1, high);',
      '    Merge(low, mid, high);',
      '  }',
      '}',
    ],
    cppCode: [
      'void mergeSort(int a[], int low, int high) {',
      '  if (low < high) {',
      '    int mid = (low + high) / 2;',
      '    mergeSort(a, low, mid);',
      '    mergeSort(a, mid + 1, high);',
      '    merge(a, low, mid, high);',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [14,7,3,12,9,11,6,2]' },
      { id: 'cards', label: 'Cards [85,24,63,45,17,31,96,50]' },
    ],
    buildSteps: (presetId) => {
      const initial =
        presetId === 'cards' ? [85, 24, 63, 45, 17, 31, 96, 50] : [14, 7, 3, 12, 9, 11, 6, 2];
      const arr = makeTrackedArray(initial, 'ms');
      const steps: StepSnapshot[] = [];
      const treeNodes: TreeVisualNode[] = [];
      const stack: { id: string; label: string; argText: string; state: 'active' | 'waiting' | 'returning' | 'base' }[] = [];
      let nodeCounter = 0;

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        lo: number,
        hi: number,
        stateRole: ElementRole,
      ) => {
        const states: Record<number, ElementRole> = {};
        for (let i = lo; i <= hi; i++) states[i] = stateRole;
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { low: lo, high: hi, subarray: `[${arr.slice(lo, hi + 1).map((x) => x.value).join(', ')}]` },
          {
            type: 'tree-call',
            variant: 'merge-tree',
            frames: stack.map((f) => ({ ...f })),
            treeNodes: treeNodes.map((n) => ({ ...n })),
            arrayPreview: toArrayItems(arr, states),
            arrayBrackets: [{ start: lo, end: hi, label: `active [${lo}..${hi}]`, role: stateRole === 'settled' ? 'settled' : stateRole === 'swap' ? 'swap' : 'check' }],
          },
        );
      };

      function sortRange(lo: number, hi: number, parentId: string | null): string {
        const id = `tn-${nodeCounter++}`;
        const sliceLabel = `[${arr.slice(lo, hi + 1).map((x) => x.value).join(',')}]`;
        const node: TreeVisualNode = {
          id,
          label: `${lo}..${hi}`,
          sublabel: sliceLabel,
          parentId,
          state: 'compare',
        };
        treeNodes.push(node);
        stack.forEach((f) => {
          f.state = 'waiting';
        });
        stack.push({ id, label: 'MergeSort', argText: `${lo}, ${hi}`, state: 'active' });

        if (lo >= hi) {
          node.state = 'settled';
          stack[stack.length - 1].state = 'base';
          emit('settled', 3, 2, `Base case [${lo}..${hi}] (${arr[lo].value}) has 1 element — already sorted.`, lo, hi, 'settled');
          stack.pop();
          return id;
        }

        const mid = Math.floor((lo + hi) / 2);
        emit(
          'compare',
          6,
          4,
          `Split [${lo}..${hi}] at mid = ${mid}; recurse into MergeSort(${lo}, ${mid}) and MergeSort(${mid + 1}, ${hi}).`,
          lo,
          hi,
          'compare',
        );

        sortRange(lo, mid, id);
        sortRange(mid + 1, hi, id);

        const merged = arr.slice(lo, hi + 1).sort((x, y) => x.value - y.value);
        for (let k = 0; k < merged.length; k++) {
          arr[lo + k] = merged[k];
        }
        node.sublabel = `[${arr.slice(lo, hi + 1).map((x) => x.value).join(',')}]`;
        node.state = 'settled';
        stack[stack.length - 1].state = 'returning';

        emit(
          'swap',
          8,
          6,
          `Combine sorted halves [${lo}..${mid}] and [${mid + 1}..${hi}] into [${arr.slice(lo, hi + 1).map((x) => x.value).join(', ')}].`,
          lo,
          hi,
          'swap',
        );
        stack.pop();
        return id;
      }

      sortRange(0, arr.length - 1, null);
      emit('done', 1, 8, 'Merge Sort complete: full array is now sorted.', 0, arr.length - 1, 'settled');
      return steps;
    },
  },
  {
    id: 'partition',
    topic: 'sorting',
    name: 'Partition (Quick Sort)',
    sourceRef: 'Attached Notes • Partition(A, p, r)',
    pseudocode: [
      'Partition(A, p, r)',
      '1. x = A[r]',
      '2. i = p - 1',
      '3. for j = p to r - 1',
      '4.     if A[j] <= x',
      '5.         i = i + 1',
      '6.         exchange A[i] with A[j]',
      '7. exchange A[i + 1] with A[r]',
      '8. return i + 1',
    ],
    cppCode: [
      'int partition(int A[], int p, int r) {',
      '  int x = A[r];',
      '  int i = p - 1;',
      '  for (int j = p; j <= r - 1; j++) {',
      '    if (A[j] <= x) {',
      '      i = i + 1;',
      '      swap(A[i], A[j]);',
      '    }',
      '  }',
      '  swap(A[i + 1], A[r]);',
      '  return i + 1;',
      '}',
    ],
    presets: [
      { id: 'compact', label: 'Compact [25,57,48,37,12,92,86,33]' },
      { id: 'slide', label: 'Slide [4,3,6,9,2,4,3,1,2,8,5]' },
    ],
    buildSteps: (presetId) => {
      const initial =
        presetId === 'slide' ? [4, 3, 6, 9, 2, 4, 3, 1, 2, 8, 5] : [25, 57, 48, 37, 12, 92, 86, 33];
      const arr = makeTrackedArray(initial, 'pt');
      const p = 0;
      const r = arr.length - 1;
      const x = arr[r].value;
      let i = p - 1;
      const steps: StepSnapshot[] = [];

      const getBrackets = (curI: number, curJ: number) => {
        const res = [];
        if (curI >= p) {
          res.push({ start: p, end: curI, label: '<= x', role: 'settled' as const });
        }
        if (curJ - 1 > curI) {
          res.push({ start: curI + 1, end: curJ - 1, label: '> x', role: 'swap' as const });
        }
        return res;
      };

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 3,
        cppLine: 3,
        explanation: `Choose pivot x = A[${r}] (${x}) and initialize i = p - 1 = ${i}.`,
        watch: { x, p, r, i, j: p },
        arr,
        states: { [r]: 'pivot' },
        pointers: [
          { name: 'i', index: i, role: 'settled' },
          { name: 'p', index: p, role: 'neutral' },
          { name: 'x', index: r, role: 'pivot' },
        ],
      });

      for (let j = p; j <= r - 1; j++) {
        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 5,
          cppLine: 5,
          explanation: `j = ${j}: check if A[${j}] (${arr[j].value}) <= x (${x}).`,
          watch: { x, p, r, i, j, 'A[j]': arr[j].value },
          arr,
          states: { [r]: 'pivot', [j]: 'compare' },
          pointers: [
            { name: 'i', index: i, role: 'settled' },
            { name: 'j', index: j, role: 'check' },
            { name: 'x', index: r, role: 'pivot' },
          ],
          brackets: getBrackets(i, j),
        });

        if (arr[j].value <= x) {
          i += 1;
          [arr[i], arr[j]] = [arr[j], arr[i]];
          makeBarStep(steps, {
            op: 'swap',
            pseudoLine: 7,
            cppLine: 7,
            explanation: `A[${j}] <= ${x}: increment i to ${i} and exchange A[${i}] with A[${j}].`,
            watch: { x, i, j, swapped: i === j ? `${arr[i].value} (self)` : `${arr[j].value} ↔ ${arr[i].value}` },
            arr,
            states: { [r]: 'pivot', [i]: 'swap', [j]: 'swap' },
            pointers: [
              { name: 'i', index: i, role: 'settled' },
              { name: 'j', index: j, role: 'swap' },
              { name: 'x', index: r, role: 'pivot' },
            ],
            brackets: getBrackets(i, j + 1),
          });
        }
      }

      const q = i + 1;
      if (q !== r) {
        [arr[q], arr[r]] = [arr[r], arr[q]];
      }

      const finalStates: Record<number, ElementRole> = { [q]: 'pivot' };
      const finalBrackets = [];
      if (q > p) {
        finalBrackets.push({ start: p, end: q - 1, label: '<= x', role: 'settled' as const });
      }
      finalBrackets.push({ start: q, end: q, label: 'x ◆', role: 'pivot' as const });
      if (q < r) {
        finalBrackets.push({ start: q + 1, end: r, label: '> x', role: 'swap' as const });
      }

      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 8,
        cppLine: 10,
        explanation: `Exchange A[i+1] (A[${q}]) with A[${r}] and return i + 1 = ${q}.`,
        watch: { x, 'i+1': q, pivotIndex: q },
        arr,
        states: finalStates,
        pointers: [{ name: 'q', index: q, role: 'pivot' }],
        brackets: finalBrackets,
      });

      return steps;
    },
  },
  {
    id: 'quick-sort',
    topic: 'sorting',
    name: 'Quick Sort',
    sourceRef: 'Attached Notes • QuickSort(A, p, r) + Partition(A, p, r)',
    pseudocode: [
      'QuickSort(A, p, r)',
      '1. if p < r',
      '2.     q = Partition(A, p, r)',
      '3.     QuickSort(A, p, q - 1)',
      '4.     QuickSort(A, q + 1, r)',
      '',
      'Partition(A, p, r)',
      '1. x = A[r]',
      '2. i = p - 1',
      '3. for j = p to r - 1',
      '4.     if A[j] <= x',
      '5.         i = i + 1',
      '6.         exchange A[i] with A[j]',
      '7. exchange A[i + 1] with A[r]',
      '8. return i + 1',
    ],
    cppCode: [
      'int partition(int A[], int p, int r) {',
      '  int x = A[r];',
      '  int i = p - 1;',
      '  for (int j = p; j <= r - 1; j++) {',
      '    if (A[j] <= x) {',
      '      i = i + 1;',
      '      swap(A[i], A[j]);',
      '    }',
      '  }',
      '  swap(A[i + 1], A[r]);',
      '  return i + 1;',
      '}',
      '',
      'void quickSort(int A[], int p, int r) {',
      '  if (p < r) {',
      '    int q = partition(A, p, r);',
      '    quickSort(A, p, q - 1);',
      '    quickSort(A, q + 1, r);',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [25,57,48,37,12]' },
      { id: 'eight', label: '8 Items [14,7,3,12,9,11,6,2]' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'eight' ? [14, 7, 3, 12, 9, 11, 6, 2] : [25, 57, 48, 37, 12];
      const arr = makeTrackedArray(initial, 'qs');
      const settled = new Set<number>();
      const steps: StepSnapshot[] = [];

      const stateWith = (extra: Record<number, ElementRole>) => {
        const s: Record<number, ElementRole> = {};
        settled.forEach((idx) => {
          s[idx] = 'settled';
        });
        return { ...s, ...extra };
      };

      const getPartitionBrackets = (lo: number, curI: number, curJ: number) => {
        const res = [];
        if (curI >= lo) {
          res.push({ start: lo, end: curI, label: '<= x', role: 'settled' as const });
        }
        if (curJ - 1 > curI) {
          res.push({ start: curI + 1, end: curJ - 1, label: '> x', role: 'swap' as const });
        }
        return res;
      };

      function qs(p: number, r: number) {
        if (p > r) return;
        if (p === r) {
          settled.add(p);
          makeBarStep(steps, {
            op: 'settled',
            pseudoLine: 2,
            cppLine: 15,
            explanation: `Single element at index ${p} (${arr[p].value}): p < r is false, settled.`,
            watch: { p, r, settled: arr[p].value },
            arr,
            states: stateWith({}),
          });
          return;
        }

        // Line 2 of QuickSort: q = Partition(A, p, r)
        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 3,
          cppLine: 16,
          explanation: `p = ${p} < r = ${r}: call Partition(A, ${p}, ${r}).`,
          watch: { p, r },
          arr,
          states: stateWith({ [r]: 'pivot' }),
          pointers: [
            { name: 'p', index: p, role: 'check' },
            { name: 'r', index: r, role: 'pivot' },
          ],
          brackets: [{ start: p, end: r, label: `A[${p}..${r}]`, role: 'check' }],
        });

        const x = arr[r].value;
        let i = p - 1;

        // Partition lines 1-2: x = A[r], i = p - 1
        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 9,
          cppLine: 3,
          explanation: `Set pivot x = A[${r}] (${x}) and initialize i = p - 1 = ${i}.`,
          watch: { p, r, x, i },
          arr,
          states: stateWith({ [r]: 'pivot' }),
          pointers: [
            { name: 'i', index: i, role: 'settled' },
            { name: 'p', index: p, role: 'check' },
            { name: 'x', index: r, role: 'pivot' },
          ],
          brackets: [{ start: p, end: r, label: `A[${p}..${r}]`, role: 'check' }],
        });

        for (let j = p; j <= r - 1; j++) {
          // Partition line 4: if A[j] <= x
          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 11,
            cppLine: 5,
            explanation: `j = ${j}: check if A[${j}] (${arr[j].value}) <= x (${x}).`,
            watch: { p, r, x, i, j, 'A[j]': arr[j].value },
            arr,
            states: stateWith({ [r]: 'pivot', [j]: 'compare' }),
            pointers: [
              { name: 'i', index: i, role: 'settled' },
              { name: 'j', index: j, role: 'check' },
              { name: 'x', index: r, role: 'pivot' },
            ],
            brackets: getPartitionBrackets(p, i, j),
          });

          if (arr[j].value <= x) {
            i += 1;
            [arr[i], arr[j]] = [arr[j], arr[i]];
            // Partition lines 5-6: i = i + 1; exchange A[i] with A[j]
            makeBarStep(steps, {
              op: 'swap',
              pseudoLine: 13,
              cppLine: 7,
              explanation: `A[${j}] <= ${x}: increment i to ${i} and exchange A[${i}] with A[${j}].`,
              watch: {
                p,
                r,
                x,
                i,
                j,
                swapped: i === j ? `${arr[i].value} (self)` : `${arr[j].value} ↔ ${arr[i].value}`,
              },
              arr,
              states: stateWith({ [r]: 'pivot', [i]: 'swap', [j]: 'swap' }),
              pointers: [
                { name: 'i', index: i, role: 'settled' },
                { name: 'j', index: j, role: 'swap' },
                { name: 'x', index: r, role: 'pivot' },
              ],
              brackets: getPartitionBrackets(p, i, j + 1),
            });
          }
        }

        const q = i + 1;
        if (q !== r) {
          [arr[q], arr[r]] = [arr[r], arr[q]];
        }

        // Partition line 7: exchange A[i + 1] with A[r]
        makeBarStep(steps, {
          op: q !== r ? 'swap' : 'compare',
          pseudoLine: 14,
          cppLine: 10,
          explanation: `Exchange A[i + 1] (A[${q}]) with pivot A[${r}] (${x}).`,
          watch: { p, r, x, 'i+1': q },
          arr,
          states: stateWith(q !== r ? { [q]: 'swap', [r]: 'swap' } : { [q]: 'pivot' }),
          pointers: [{ name: 'i+1', index: q, role: 'pivot' }],
        });

        settled.add(q);

        const brackets = [];
        if (q > p) {
          brackets.push({ start: p, end: q - 1, label: '<= x', role: 'check' as const });
        }
        brackets.push({ start: q, end: q, label: 'q ✓', role: 'settled' as const });
        if (q < r) {
          brackets.push({ start: q + 1, end: r, label: '> x', role: 'swap' as const });
        }

        // Partition line 8: return i + 1
        makeBarStep(steps, {
          op: 'settled',
          pseudoLine: 15,
          cppLine: 11,
          explanation: `Return pivot index q = ${q}; A[${q}] (${x}) is in its final sorted position.`,
          watch: { p, r, x, q },
          arr,
          states: stateWith({}),
          pointers: [{ name: 'q', index: q, role: 'settled' }],
          brackets,
        });

        if (p <= q - 1) {
          // QuickSort line 3: QuickSort(A, p, q - 1)
          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 4,
            cppLine: 17,
            explanation: `Recurse left subarray: QuickSort(A, ${p}, ${q - 1}).`,
            watch: { p, 'q-1': q - 1 },
            arr,
            states: stateWith({}),
            brackets: [{ start: p, end: q - 1, label: `QuickSort(${p}..${q - 1})`, role: 'check' }],
          });
          qs(p, q - 1);
        }

        if (q + 1 <= r) {
          // QuickSort line 4: QuickSort(A, q + 1, r)
          makeBarStep(steps, {
            op: 'compare',
            pseudoLine: 5,
            cppLine: 18,
            explanation: `Recurse right subarray: QuickSort(A, ${q + 1}, ${r}).`,
            watch: { 'q+1': q + 1, r },
            arr,
            states: stateWith({}),
            brackets: [{ start: q + 1, end: r, label: `QuickSort(${q + 1}..${r})`, role: 'check' }],
          });
          qs(q + 1, r);
        }
      }

      qs(0, arr.length - 1);
      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 1,
        cppLine: 20,
        explanation: 'Quick Sort finished: every pivot and subarray is sorted.',
        watch: { n: arr.length, status: 'sorted' },
        arr,
        states: stateWith({}),
        brackets: [{ start: 0, end: arr.length - 1, label: 'sorted ✓', role: 'settled' }],
      });
      return steps;
    },
  },
  {
    id: 'bucket-sort',
    topic: 'sorting',
    name: 'Bucket Sort',
    sourceRef: 'PDF 2 • p.105–106',
    pseudocode: [
      'void BucketSort(int A[], int n)',
      '{',
      '  int bucket[max];',
      '  for(i = 0; i < max; i++)',
      '    bucket[i] = 0;',
      '  for(j = 0; j < n; j++)',
      '    ++bucket[A[j]];',
      '  for(i = 0, j = 0; i < max; i++)',
      '    for(; bucket[i] > 0; --bucket[i])',
      '      A[j++] = i;',
      '}',
    ],
    cppCode: [
      'void BucketSort(int A[], int n) {',
      '  int bucket[10] = {0};',
      '  for (int j = 0; j < n; j++)',
      '    ++bucket[A[j]];',
      '  for (int i = 0, j = 0; i < 10; i++) {',
      '    for (; bucket[i] > 0; --bucket[i]) {',
      '      A[j] = i;',
      '      j++;',
      '    }',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [3,1,4,1,5,9,2,6,5,4]' },
      { id: 'compact', label: 'Compact [4,2,2,8,3,3,1]' },
    ],
    buildSteps: (presetId) => {
      const initial = presetId === 'compact' ? [4, 2, 2, 8, 3, 3, 1] : [3, 1, 4, 1, 5, 9, 2, 6, 5, 4];
      const arr: (number | '')[] = [...initial];
      const counts = Array(10).fill(0);
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        watch: Record<string, string | number>,
        activeAIdx?: number,
        activeBucket?: number,
        bucketRole: 'check' | 'swap' | 'settled' = 'check',
        allDone = false,
      ) => {
        const buckets: BucketSlot[] = counts.map((cnt, bIdx) => ({
          id: `b-${bIdx}`,
          label: `b[${bIdx}]`,
          items: [cnt],
          active: activeBucket === bIdx,
          role: bucketRole,
        }));

        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'multi-array',
          rows: [
            {
              id: 'data',
              title: 'A (data)',
              items: arr.map((v, idx) => ({
                id: `bk-a-${idx}`,
                value: v,
                state: allDone
                  ? 'settled'
                  : activeAIdx === idx
                    ? bucketRole === 'swap'
                      ? 'swap'
                      : 'compare'
                    : 'default',
              })),
              pointers: activeAIdx !== undefined ? [{ name: 'j', index: activeAIdx, role: 'check' }] : [],
            },
          ],
          buckets,
          activeDigitLabel: 'bucket[0..9] occurrence counters',
        });
      };

      emit('compare', 5, 2, 'Initialize 10 frequency buckets bucket[0..9] to 0.', { n: arr.length, phase: 'init' });

      for (let j = 0; j < initial.length; j++) {
        const val = initial[j];
        counts[val] += 1;
        emit(
          'swap',
          7,
          4,
          `Count A[${j}] = ${val}: increment bucket[${val}] to ${counts[val]}.`,
          { j, 'A[j]': val, [`bucket[${val}]`]: counts[val] },
          j,
          val,
          'swap',
        );
      }

      let writeIdx = 0;
      for (let i = 0; i < 10; i++) {
        while (counts[i] > 0) {
          arr[writeIdx] = i;
          counts[i] -= 1;
          emit(
            'settled',
            10,
            7,
            `Bucket ${i} has remaining count: write ${i} into A[${writeIdx}], increment j, and decrement bucket[${i}].`,
            { i, writeIdx, [`bucket[${i}]`]: counts[i] },
            writeIdx,
            i,
            'settled',
          );
          writeIdx += 1;
        }
      }

      emit('done', 11, 11, 'Bucket Sort complete: all elements emitted in ascending order.', { status: 'sorted' }, undefined, undefined, 'settled', true);
      return steps;
    },
  },
  {
    id: 'radix-sort',
    topic: 'sorting',
    name: 'Radix Sort',
    sourceRef: 'PDF 2 • p.111–114',
    pseudocode: [
      'void sorting::radixtsort()',
      '{',
      '  large=a[0];',
      '  for(i=1;i<n;i++) { if(a[i]>large) large=a[i]; }',
      '  pass=0; while(large>0) { pass++; large=large/10; }',
      '  div=1;',
      '  for(i=1;i<=pass;i++)',
      '  {',
      '    for(j=0;j<10;j++) count[j]=0;',
      '    for(j=0;j<n;j++)',
      '    { bktno=(a[j]/div)%10; bkt[bktno][count[bktno]]=a[j]; count[bktno]++; }',
      '    j=0;',
      '    for(bktno=0;bktno<10;bktno++)',
      '      for(k=0;k<count[bktno];k++) { a[j]=bkt[bktno][k]; j++; }',
      '    div=div*10;',
      '  }',
      '}',
    ],
    cppCode: [
      'void radixsort(int a[], int n) {',
      '  int large = *max_element(a, a + n);',
      '  for (int div = 1; large / div > 0; div *= 10) {',
      '    int count[10] = {0}, bkt[10][20];',
      '    for (int j = 0; j < n; j++) {',
      '      int bktno = (a[j] / div) % 10;',
      '      bkt[bktno][count[bktno]++] = a[j];',
      '    }',
      '    int j = 0;',
      '    for (int b = 0; b <= 9; b++)',
      '      for (int k = 0; k < count[b]; k++)',
      '        a[j++] = bkt[b][k];',
      '  }',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide [82,901,100,12,150,77,55,23]' },
      { id: 'three', label: '[101,45,543,233,212,654,833]' },
    ],
    buildSteps: (presetId) => {
      const initial =
        presetId === 'three' ? [101, 45, 543, 233, 212, 654, 833] : [82, 901, 100, 12, 150, 77, 55, 23];
      let arr: TrackedNum[] = makeTrackedArray(initial, 'rx');
      const maxVal = Math.max(...initial);
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        div: number,
        bkt: TrackedNum[][],
        activeJ?: number,
        activeBucket?: number,
        allSettled = false,
      ) => {
        const placeName = div === 1 ? 'Units (1s)' : div === 10 ? 'Tens (10s)' : 'Hundreds (100s)';
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { div, place: placeName, n: arr.length },
          {
            type: 'multi-array',
            rows: [
              {
                id: 'rx-arr',
                title: 'a[]',
                items: toArrayItems(
                  arr,
                  allSettled
                    ? Object.fromEntries(arr.map((_, i) => [i, 'settled']))
                    : activeJ !== undefined
                      ? { [activeJ]: 'compare' }
                      : {},
                ),
                pointers: activeJ !== undefined ? [{ name: 'j', index: activeJ, role: 'check' }] : [],
              },
            ],
            buckets: bkt.map((bucket, idx) => ({
              id: `rx-b-${idx}`,
              label: `Q${idx}`,
              items: bucket.map((item) => item.value),
              active: activeBucket === idx,
              role: 'swap',
            })),
            activeDigitLabel: `Digit queues 0..9 — sorting by ${placeName} place`,
          },
        );
      };

      const emptyBuckets = (): TrackedNum[][] => Array.from({ length: 10 }, () => []);
      emit('compare', 6, 2, `Max element is ${maxVal}, div = 1; process digits from least significant to most significant.`, 1, emptyBuckets());

      for (let div = 1; Math.floor(maxVal / div) > 0; div *= 10) {
        const bkt = emptyBuckets();
        for (let j = 0; j < arr.length; j++) {
          const digit = Math.floor(arr[j].value / div) % 10;
          bkt[digit].push(arr[j]);
          emit(
            'swap',
            11,
            6,
            `(${arr[j].value} / ${div}) % 10 = ${digit}: place ${arr[j].value} into bucket Q${digit}.`,
            div,
            bkt,
            j,
            digit,
          );
        }

        const nextArr: TrackedNum[] = [];
        for (let b = 0; b <= 9; b++) {
          for (const item of bkt[b]) {
            nextArr.push(item);
          }
        }
        arr = nextArr;
        emit(
          'settled',
          14,
          12,
          `Collect buckets Q0..Q9 in order back into a[] and multiply div by 10.`,
          div,
          bkt,
        );
      }

      emit('done', 17, 14, 'Radix Sort complete: all digit passes finished.', 1, emptyBuckets(), undefined, undefined, true);
      return steps;
    },
  },
];
