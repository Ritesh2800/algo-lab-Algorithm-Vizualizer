import type {
  AlgorithmDefinition,
  CallFrame,
  ElementRole,
  StepSnapshot,
} from '../types/algorithm';
import { makeBarStep, makeTrackedArray, pushStep, toArrayItems } from './helpers';

export const SEARCHING_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'linear-search',
    topic: 'searching',
    name: 'Linear Search',
    sourceRef: 'PDF 2 • p.4–16',
    pseudocode: [
      'Algorithm Search(array,target,size)',
      '{',
      '  for i = 1 to n do',
      '  {',
      '    if(array[i] = target)',
      '    {',
      '      print("Target data found")',
      '      break;',
      '    }',
      '  }',
      '  if(i >= size)',
      '    print("Target not found")',
      '}',
    ],
    cppCode: [
      'int seqsearch(int a[], int n, int key) {',
      '  for (int i = 0; i < n; i++) {',
      '    if (a[i] == key)',
      '      return i;',
      '  }',
      '  return -1;',
      '}',
    ],
    presets: [
      { id: 'find-13', label: 'Find 13 (p.5)' },
      { id: 'best-7', label: 'Best: 7' },
      { id: 'worst-32', label: 'Worst: 32' },
      { id: 'miss-99', label: 'Missing: 99' },
    ],
    buildSteps: (presetId) => {
      const targetMap: Record<string, number> = {
        'find-13': 13,
        'best-7': 7,
        'worst-32': 32,
        'miss-99': 99,
      };
      const target = targetMap[presetId] ?? 13;
      const arr = makeTrackedArray([7, 12, 5, 22, 13, 32], 'ls');
      const steps: StepSnapshot[] = [];

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 1,
        cppLine: 1,
        explanation: `Start sequential scan on array of size ${arr.length} looking for target = ${target}.`,
        watch: { target, n: arr.length, i: 0, comps: 0 },
        arr,
        targetBanner: `target = ${target}`,
      });

      let comps = 0;
      for (let i = 0; i < arr.length; i++) {
        comps += 1;
        const states: Record<number, ElementRole> = {};
        for (let prev = 0; prev < i; prev++) states[prev] = 'eliminated';
        states[i] = 'compare';

        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 5,
          cppLine: 3,
          explanation: `Loop i = ${i}: compare a[${i}] (${arr[i].value}) with target (${target}).`,
          watch: { target, i, 'a[i]': arr[i].value, comps },
          arr,
          states,
          pointers: [{ name: 'i', index: i, role: 'check' }],
          targetBanner: `target = ${target}`,
        });

        if (arr[i].value === target) {
          const foundStates: Record<number, ElementRole> = {};
          for (let prev = 0; prev < i; prev++) foundStates[prev] = 'eliminated';
          foundStates[i] = 'settled';

          makeBarStep(steps, {
            op: 'done',
            pseudoLine: 7,
            cppLine: 4,
            explanation: `Target ${target} matched at index ${i} after ${comps} comparison${comps === 1 ? '' : 's'}.`,
            watch: { target, i, result: i, comps },
            arr,
            states: foundStates,
            pointers: [{ name: 'i', index: i, role: 'settled' }],
            targetBanner: `target = ${target} · found at [${i}]`,
          });
          return steps;
        }
      }

      const missStates: Record<number, ElementRole> = {};
      for (let k = 0; k < arr.length; k++) missStates[k] = 'eliminated';

      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 12,
        cppLine: 6,
        explanation: `Reached end of array without finding ${target}, so print "Target not found".`,
        watch: { target, i: arr.length, result: -1, comps },
        arr,
        states: missStates,
        pointers: [{ name: 'i', index: arr.length, role: 'neutral' }],
        targetBanner: `target = ${target} · not found (-1)`,
      });

      return steps;
    },
  },
  {
    id: 'sentinel-search',
    topic: 'searching',
    name: 'Sentinel Search',
    sourceRef: 'PDF 2 • p.18–19',
    pseudocode: [
      'int seqsearch_sentinel(int key)',
      '{',
      '  a[n]=key; //place target at the end of the list',
      '  While (key!=a[i])',
      '  {',
      '    i++;',
      '  }',
      '  if(i<n)',
      '    return i;',
      '  else',
      '    return -1; //not found',
      '}',
    ],
    cppCode: [
      'int seqsearch_sentinel(int a[], int n, int key) {',
      '  a[n] = key;',
      '  int i = 0;',
      '  while (a[i] != key) {',
      '    i++;',
      '  }',
      '  if (i < n) return i;',
      '  else return -1;',
      '}',
    ],
    presets: [
      { id: 'find-13', label: 'Find 13' },
      { id: 'miss-99', label: 'Missing: 99 (Sentinel)' },
    ],
    buildSteps: (presetId) => {
      const key = presetId === 'miss-99' ? 99 : 13;
      const base = [7, 12, 5, 22, 13, 32];
      const n = base.length;
      const arr = makeTrackedArray([...base, key], 'ss');
      const steps: StepSnapshot[] = [];

      makeBarStep(steps, {
        op: 'swap',
        pseudoLine: 3,
        cppLine: 2,
        explanation: `Place key ${key} at a[${n}] as the sentinel so the loop needs no bounds check.`,
        watch: { key, n, 'a[n]': key },
        arr,
        states: { [n]: 'pivot' },
        sentinelIndex: n,
        targetBanner: `key = ${key} · sentinel at [${n}]`,
      });

      let i = 0;
      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 4,
        cppLine: 3,
        explanation: 'Initialize scan index i = 0 at the start of the array.',
        watch: { key, n, i, 'a[i]': arr[0].value },
        arr,
        states: { [n]: 'pivot', 0: 'compare' },
        pointers: [{ name: 'i', index: 0, role: 'check' }],
        sentinelIndex: n,
        targetBanner: `key = ${key}`,
      });

      while (arr[i].value !== key) {
        const states: Record<number, ElementRole> = { [n]: 'pivot' };
        for (let k = 0; k < i; k++) states[k] = 'eliminated';
        states[i] = 'compare';

        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 6,
          cppLine: 5,
          explanation: `a[${i}] (${arr[i].value}) != ${key}, so advance i to ${i + 1}.`,
          watch: { key, n, i, 'a[i]': arr[i].value },
          arr,
          states,
          pointers: [{ name: 'i', index: i, role: 'check' }],
          sentinelIndex: n,
          targetBanner: `key = ${key}`,
        });
        i += 1;
      }

      const stopStates: Record<number, ElementRole> = { [n]: 'pivot' };
      for (let k = 0; k < i; k++) stopStates[k] = 'eliminated';
      stopStates[i] = i < n ? 'settled' : 'swap';

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 4,
        cppLine: 4,
        explanation: `Loop stops because a[${i}] equals ${key}.`,
        watch: { key, n, i, 'a[i]': arr[i].value },
        arr,
        states: stopStates,
        pointers: [{ name: 'i', index: i, role: i < n ? 'settled' : 'swap' }],
        sentinelIndex: n,
        targetBanner: `key = ${key}`,
      });

      makeBarStep(steps, {
        op: 'done',
        pseudoLine: i < n ? 9 : 11,
        cppLine: i < n ? 7 : 8,
        explanation:
          i < n
            ? `Since i (${i}) < n (${n}), the match is real; return index ${i}.`
            : `Since i (${i}) == n (${n}), we hit the sentinel and return -1.`,
        watch: { key, n, i, result: i < n ? i : -1 },
        arr,
        states: stopStates,
        pointers: [{ name: 'i', index: i, role: i < n ? 'settled' : 'swap' }],
        sentinelIndex: n,
        targetBanner: i < n ? `Found at [${i}]` : 'Sentinel reached · return -1',
      });

      return steps;
    },
  },
  {
    id: 'binary-search-iter',
    topic: 'searching',
    name: 'Binary Search (Iterative)',
    sourceRef: 'PDF 2 • p.22–30',
    pseudocode: [
      'Algorithm binary_search(a[], low, high, key)',
      '{',
      '  while(low<=high) {',
      '    mid=(low+high)/2;',
      '    if(a[mid]==key) {',
      '      flag=1;',
      '      return flag; } //end if',
      '    else if (key<a[mid])',
      '      high=mid-1;',
      '    else',
      '      low=mid+1;',
      '  } //end while',
      '  If (flag==0)',
      '  { return flag;}',
      '}//end binary_search',
    ],
    cppCode: [
      'int binary_search(int a[], int low, int high, int key) {',
      '  while (low <= high) {',
      '    int mid = (low + high) / 2;',
      '    if (a[mid] == key) {',
      '      return mid;',
      '    } else if (key < a[mid]) {',
      '      high = mid - 1;',
      '    } else {',
      '      low = mid + 1;',
      '    }',
      '  }',
      '  return -1;',
      '}',
    ],
    presets: [
      { id: 'find-42', label: 'Find 42 (p.24–30)' },
      { id: 'find-84', label: 'Find 84' },
      { id: 'miss-50', label: 'Missing: 50' },
    ],
    buildSteps: (presetId) => {
      const key = presetId === 'find-84' ? 84 : presetId === 'miss-50' ? 50 : 42;
      const arr = makeTrackedArray([1, 7, 9, 12, 33, 42, 59, 76, 81, 84, 91, 92, 93, 99], 'bs');
      const steps: StepSnapshot[] = [];
      let low = 0;
      let high = arr.length - 1;

      const buildStates = (lo: number, hi: number, mid?: number, found?: boolean) => {
        const s: Record<number, ElementRole> = {};
        for (let idx = 0; idx < arr.length; idx++) {
          if (idx < lo || idx > hi) s[idx] = 'eliminated';
        }
        if (mid !== undefined) {
          s[mid] = found ? 'settled' : 'compare';
        }
        return s;
      };

      makeBarStep(steps, {
        op: 'compare',
        pseudoLine: 1,
        cppLine: 1,
        explanation: `Search sorted array of ${arr.length} elements for key = ${key} with low = ${low}, high = ${high}.`,
        watch: { key, low, high, mid: '-' },
        arr,
        pointers: [
          { name: 'low', index: low, role: 'neutral' },
          { name: 'high', index: high, role: 'neutral' },
        ],
        brackets: [{ start: low, end: high, label: 'active range', role: 'check' }],
        targetBanner: `key = ${key}`,
      });

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        makeBarStep(steps, {
          op: 'compare',
          pseudoLine: 4,
          cppLine: 3,
          explanation: `while (low <= high): compute mid = (${low} + ${high}) / 2 = ${mid}, where a[${mid}] = ${arr[mid].value}.`,
          watch: { key, low, high, mid, 'a[mid]': arr[mid].value },
          arr,
          states: buildStates(low, high, mid),
          pointers: [
            { name: 'low', index: low, role: 'neutral' },
            { name: 'mid', index: mid, role: 'check' },
            { name: 'high', index: high, role: 'neutral' },
          ],
          brackets: [{ start: low, end: high, label: `search [${low}..${high}]`, role: 'check' }],
          targetBanner: `key = ${key}`,
        });

        if (arr[mid].value === key) {
          makeBarStep(steps, {
            op: 'done',
            pseudoLine: 7,
            cppLine: 5,
            explanation: `Match found: a[${mid}] == ${key}, set flag = 1 and return.`,
            watch: { key, low, high, mid, result: mid },
            arr,
            states: buildStates(low, high, mid, true),
            pointers: [{ name: 'mid', index: mid, role: 'settled' }],
            targetBanner: `Found ${key} at index ${mid}`,
          });
          return steps;
        }

        if (key < arr[mid].value) {
          high = mid - 1;
          makeBarStep(steps, {
            op: 'swap',
            pseudoLine: 9,
            cppLine: 7,
            explanation: `Since ${key} < ${arr[mid].value}, discard right half and set high = ${high}.`,
            watch: { key, low, high, mid },
            arr,
            states: buildStates(low, high),
            pointers: [
              { name: 'low', index: low, role: 'neutral' },
              { name: 'high', index: high, role: 'swap' },
            ],
            brackets:
              low <= high
                ? [{ start: low, end: high, label: `left [${low}..${high}]`, role: 'check' }]
                : [],
            targetBanner: `key = ${key}`,
          });
        } else {
          low = mid + 1;
          makeBarStep(steps, {
            op: 'swap',
            pseudoLine: 11,
            cppLine: 9,
            explanation: `Since ${key} > ${arr[mid].value}, discard left half and set low = ${low}.`,
            watch: { key, low, high, mid },
            arr,
            states: buildStates(low, high),
            pointers: [
              { name: 'low', index: low, role: 'swap' },
              { name: 'high', index: high, role: 'neutral' },
            ],
            brackets:
              low <= high
                ? [{ start: low, end: high, label: `right [${low}..${high}]`, role: 'check' }]
                : [],
            targetBanner: `key = ${key}`,
          });
        }
      }

      makeBarStep(steps, {
        op: 'done',
        pseudoLine: 14,
        cppLine: 12,
        explanation: `low (${low}) > high (${high}), so ${key} is not in the array; return flag = 0 (-1).`,
        watch: { key, low, high, result: -1 },
        arr,
        states: buildStates(1, 0),
        pointers: [
          { name: 'high', index: high, role: 'neutral' },
          { name: 'low', index: low, role: 'swap' },
        ],
        targetBanner: `${key} not found (-1)`,
      });

      return steps;
    },
  },
  {
    id: 'binary-search-rec',
    topic: 'searching',
    name: 'Binary Search (Recursive)',
    sourceRef: 'PDF 2 • p.31',
    pseudocode: [
      'Algorithm binary_search(a[], low, high, key)',
      '{',
      '  if(low<=high) {',
      '    mid=(low+high)/2;',
      '    if(a[mid]==key)',
      '      return mid;',
      '    else if (key<a[mid])',
      '      return binary_search(a,low,mid-1,key);',
      '    else',
      '      return binary_search(a,mid+1,high,key);}',
      '  return -1;',
      '}',
    ],
    cppCode: [
      'int binary_search(int a[], int low, int high, int key) {',
      '  if (low <= high) {',
      '    int mid = (low + high) / 2;',
      '    if (a[mid] == key) return mid;',
      '    else if (key < a[mid])',
      '      return binary_search(a, low, mid - 1, key);',
      '    else',
      '      return binary_search(a, mid + 1, high, key);',
      '  }',
      '  return -1;',
      '}',
    ],
    presets: [
      { id: 'find-42', label: 'Find 42' },
      { id: 'find-7', label: 'Find 7' },
      { id: 'miss-50', label: 'Missing: 50' },
    ],
    buildSteps: (presetId) => {
      const key = presetId === 'find-7' ? 7 : presetId === 'miss-50' ? 50 : 42;
      const arr = makeTrackedArray([1, 7, 9, 12, 33, 42, 59, 76, 81, 84], 'bsr');
      const steps: StepSnapshot[] = [];
      const stack: CallFrame[] = [];

      const getStates = (lo: number, hi: number, mid?: number, found?: boolean) => {
        const s: Record<number, ElementRole> = {};
        for (let i = 0; i < arr.length; i++) {
          if (i < lo || i > hi) s[i] = 'eliminated';
        }
        if (mid !== undefined) s[mid] = found ? 'settled' : 'compare';
        return s;
      };

      const pushVisual = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        watch: Record<string, string | number>,
        lo: number,
        hi: number,
        mid?: number,
        found?: boolean,
      ) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'call-stack',
          frames: stack.map((f) => ({ ...f })),
          arrayPreview: toArrayItems(arr, getStates(lo, hi, mid, found)),
          arrayPointers: [
            ...(lo >= 0 && lo < arr.length ? [{ name: 'low', index: lo, role: 'neutral' as const }] : []),
            ...(mid !== undefined ? [{ name: 'mid', index: mid, role: (found ? 'settled' : 'check') as 'settled' | 'check' }] : []),
            ...(hi >= 0 && hi < arr.length ? [{ name: 'high', index: hi, role: 'neutral' as const }] : []),
          ],
          arrayBrackets:
            lo <= hi
              ? [{ start: lo, end: hi, label: `range [${lo}..${hi}]`, role: found ? 'settled' : 'check' }]
              : [],
        });
      };

      function recurse(lo: number, hi: number, depth: number): number {
        const frameId = `f-${depth}`;
        stack.forEach((f) => {
          f.state = 'waiting';
        });
        stack.push({
          id: frameId,
          label: 'binary_search',
          argText: `low=${lo}, high=${hi}, key=${key}`,
          state: 'active',
        });

        pushVisual(
          'compare',
          3,
          2,
          `Enter frame binary_search(low=${lo}, high=${hi}) checking if ${lo} <= ${hi}.`,
          { depth, low: lo, high: hi, key },
          lo,
          hi,
        );

        if (lo > hi) {
          stack[stack.length - 1].state = 'base';
          stack[stack.length - 1].returnValue = '-1';
          pushVisual(
            'settled',
            11,
            10,
            `Base case reached (${lo} > ${hi}): key ${key} not found, return -1.`,
            { depth, low: lo, high: hi, result: -1 },
            lo,
            hi,
          );
          return -1;
        }

        const mid = Math.floor((lo + hi) / 2);
        pushVisual(
          'compare',
          4,
          3,
          `Check mid = ${mid}: compare a[${mid}] (${arr[mid].value}) with key (${key}).`,
          { depth, low: lo, high: hi, mid, 'a[mid]': arr[mid].value },
          lo,
          hi,
          mid,
        );

        if (arr[mid].value === key) {
          stack[stack.length - 1].state = 'returning';
          stack[stack.length - 1].returnValue = String(mid);
          pushVisual(
            'settled',
            6,
            4,
            `Base case match: a[${mid}] == ${key}, return index ${mid}.`,
            { depth, mid, result: mid },
            lo,
            hi,
            mid,
            true,
          );
          return mid;
        }

        let res: number;
        if (key < arr[mid].value) {
          stack[stack.length - 1].waitingText = `waits on (${lo}..${mid - 1})`;
          pushVisual(
            'swap',
            8,
            6,
            `${key} < ${arr[mid].value}: recurse on left subarray [${lo}..${mid - 1}].`,
            { depth, mid, nextCall: `[${lo}..${mid - 1}]` },
            lo,
            hi,
            mid,
          );
          res = recurse(lo, mid - 1, depth + 1);
        } else {
          stack[stack.length - 1].waitingText = `waits on (${mid + 1}..${hi})`;
          pushVisual(
            'swap',
            10,
            8,
            `${key} > ${arr[mid].value}: recurse on right subarray [${mid + 1}..${hi}].`,
            { depth, mid, nextCall: `[${mid + 1}..${hi}]` },
            lo,
            hi,
            mid,
          );
          res = recurse(mid + 1, hi, depth + 1);
        }

        stack.pop();
        if (stack.length > 0) {
          stack[stack.length - 1].state = 'returning';
          stack[stack.length - 1].returnValue = String(res);
          pushVisual(
            'settled',
            1,
            1,
            `Unwind call stack returning ${res} back to caller.`,
            { depth, returned: res },
            lo,
            hi,
            res >= 0 ? res : undefined,
            res >= 0,
          );
        }
        return res;
      }

      const finalAns = recurse(0, arr.length - 1, 1);
      pushVisual(
        'done',
        finalAns >= 0 ? 6 : 11,
        finalAns >= 0 ? 4 : 10,
        finalAns >= 0
          ? `Recursive binary search complete: found ${key} at index ${finalAns}.`
          : `Recursive binary search complete: ${key} not found (-1).`,
        { key, result: finalAns },
        0,
        arr.length - 1,
        finalAns >= 0 ? finalAns : undefined,
        finalAns >= 0,
      );

      return steps;
    },
  },
];
