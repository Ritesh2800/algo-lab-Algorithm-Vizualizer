import type { AlgorithmDefinition, CallFrame, StepSnapshot, TreeVisualNode } from '../types/algorithm';
import { pushStep } from './helpers';

export const RECURSION_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'rec-factorial',
    topic: 'recursion',
    name: 'Factorial (Call Stack)',
    sourceRef: 'PDF 3 • §2.9–2.10 p.20–22',
    pseudocode: [
      'int factorial(int a)',
      '{',
      '  if (a == 0)',
      '    return (1);',
      '  else',
      '    return (a * factorial(a - 1));',
      '}',
    ],
    cppCode: [
      'int factorial(int a) {',
      '  if (a == 0)',
      '    return 1;',
      '  else',
      '    return a * factorial(a - 1);',
      '}',
    ],
    presets: [
      { id: '4', label: 'factorial(4) (p.22)' },
      { id: '5', label: 'factorial(5)' },
    ],
    buildSteps: (presetId) => {
      const startN = presetId === '5' ? 5 : 4;
      const frames: CallFrame[] = [];
      const steps: StepSnapshot[] = [];

      const emit = (op: StepSnapshot['op'], pLine: number, cLine: number, explanation: string, watch: Record<string, string | number>) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'call-stack',
          frames: frames.map((f) => ({ ...f })),
        });
      };

      function run(a: number): number {
        frames.forEach((f) => (f.state = 'waiting'));
        frames.push({
          id: `fact-${a}`,
          label: 'factorial',
          argText: `a=${a}`,
          waitingText: a === 0 ? 'base case' : `${a} * factorial(${a - 1})`,
          state: 'active',
        });
        emit('compare', 3, 2, `Push frame factorial(${a}); check base case a == 0.`, { a, depth: frames.length });

        if (a === 0) {
          frames[frames.length - 1].state = 'base';
          frames[frames.length - 1].returnValue = '1';
          emit('settled', 4, 3, 'Base case reached at a == 0: return 1.', { a: 0, returnVal: 1 });
          frames.pop();
          return 1;
        }

        emit('swap', 6, 5, `Pause factorial(${a}) waiting on factorial(${a - 1}).`, { a, call: `factorial(${a - 1})` });
        const sub = run(a - 1);
        const res = a * sub;
        frames[frames.length - 1].state = 'returning';
        frames[frames.length - 1].returnValue = `${a} * ${sub} = ${res}`;
        emit('settled', 6, 5, `Unwind factorial(${a}): multiply ${a} * ${sub} = ${res}.`, { a, subResult: sub, returnVal: res });
        frames.pop();
        return res;
      }

      const total = run(startN);
      frames.push({
        id: 'fact-done',
        label: 'main',
        argText: `factorial(${startN})`,
        returnValue: String(total),
        state: 'returning',
      });
      emit('done', 7, 6, `Call stack unwound completely: factorial(${startN}) = ${total}.`, { result: total });
      return steps;
    },
  },
  {
    id: 'rec-power',
    topic: 'recursion',
    name: 'Power (Recursive)',
    sourceRef: 'PDF 3 • §2.10 p.21–22',
    pseudocode: [
      'int power(int x, int n)',
      '{',
      '  if (n == 0)',
      '    return 1;',
      '  else',
      '    return (x * power(x, n - 1));',
      '}',
    ],
    cppCode: [
      'int power(int x, int n) {',
      '  if (n == 0)',
      '    return 1;',
      '  else',
      '    return x * power(x, n - 1);',
      '}',
    ],
    presets: [
      { id: '2-3', label: 'power(2, 3) (p.22)' },
      { id: '3-4', label: 'power(3, 4)' },
    ],
    buildSteps: (presetId) => {
      const x = presetId === '3-4' ? 3 : 2;
      const nInit = presetId === '3-4' ? 4 : 3;
      const frames: CallFrame[] = [];
      const steps: StepSnapshot[] = [];

      const emit = (op: StepSnapshot['op'], pLine: number, cLine: number, explanation: string, watch: Record<string, string | number>) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'call-stack',
          frames: frames.map((f) => ({ ...f })),
        });
      };

      function run(n: number): number {
        frames.forEach((f) => (f.state = 'waiting'));
        frames.push({
          id: `pow-${n}`,
          label: 'power',
          argText: `${x}, ${n}`,
          waitingText: n === 0 ? 'base case' : `${x} * power(${x}, ${n - 1})`,
          state: 'active',
        });
        emit('compare', 3, 2, `Call power(${x}, ${n}): test stopping case n == 0.`, { x, n, depth: frames.length });

        if (n === 0) {
          frames[frames.length - 1].state = 'base';
          frames[frames.length - 1].returnValue = '1';
          emit('settled', 4, 3, `Stopping case n == 0: ${x}^0 = 1.`, { x, n: 0, returnVal: 1 });
          frames.pop();
          return 1;
        }

        const sub = run(n - 1);
        const res = x * sub;
        frames[frames.length - 1].state = 'returning';
        frames[frames.length - 1].returnValue = `${x} * ${sub} = ${res}`;
        emit('settled', 6, 5, `Unwind power(${x}, ${n}) = ${x} * ${sub} = ${res}.`, { x, n, returnVal: res });
        frames.pop();
        return res;
      }

      const ans = run(nInit);
      frames.push({ id: 'pow-main', label: 'main', argText: `power(${x}, ${nInit})`, returnValue: String(ans), state: 'returning' });
      emit('done', 7, 6, `power(${x}, ${nInit}) returned ${ans} (stack depth was n + 1 = ${nInit + 1}).`, { result: ans });
      return steps;
    },
  },
  {
    id: 'iter-power',
    topic: 'recursion',
    name: 'Power (Iterative)',
    sourceRef: 'PDF 3 • §2.11 p.23',
    pseudocode: [
      'Algorithm power_iter(x, n)',
      '  result = 1',
      '  for i = 1 to n do',
      '    result = result * x',
      '  return result',
    ],
    cppCode: [
      'int power_iter(int x, int n) {',
      '  int result = 1;',
      '  for (int i = 1; i <= n; i++)',
      '    result = result * x;',
      '  return result;',
      '}',
    ],
    presets: [
      { id: '2-4', label: 'power_iter(2, 4)' },
      { id: '3-3', label: 'power_iter(3, 3)' },
    ],
    buildSteps: (presetId) => {
      const x = presetId === '3-3' ? 3 : 2;
      const n = presetId === '3-3' ? 3 : 4;
      const vals = Array(n).fill(x);
      let result = 1;
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        i: number,
      ) => {
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { x, n, i, result, extraFrames: 'O(1)' },
          {
            type: 'array-bars',
            items: vals.map((v, idx) => ({
              id: `ip-${idx}`,
              value: v,
              state: idx < i ? 'settled' : idx === i ? 'swap' : 'default',
            })),
            pointers: i < n ? [{ name: 'i+1', index: i, role: 'swap' }] : [],
            targetBanner: `result = ${result} (no stack frame overhead!)`,
          },
        );
      };

      emit('compare', 2, 2, `Initialize result = 1 in constant O(1) space.`, 0);
      for (let i = 1; i <= n; i++) {
        result *= x;
        emit('swap', 4, 4, `Iteration i = ${i}: result = result * ${x} = ${result}.`, i - 1);
      }
      emit('done', 5, 5, `Iterative loop finished: return result = ${result}.`, n);
      return steps;
    },
  },
  {
    id: 'rec-sum',
    topic: 'recursion',
    name: 'Sum of N Numbers',
    sourceRef: 'PDF 3 • §4.3 D p.34',
    pseudocode: [
      'Algorithm sum(n)',
      '  if (n == 0) return 0',
      '  else return n + sum(n - 1)',
    ],
    cppCode: [
      'int sum(int n) {',
      '  if (n == 0) return 0;',
      '  else return n + sum(n - 1);',
      '}',
    ],
    presets: [{ id: '3', label: 'sum(3) = 6 (p.34)' }],
    buildSteps: () => {
      const frames: CallFrame[] = [];
      const steps: StepSnapshot[] = [];
      const emit = (op: StepSnapshot['op'], pLine: number, cLine: number, explanation: string, watch: Record<string, string | number>) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'call-stack',
          frames: frames.map((f) => ({ ...f })),
        });
      };

      function run(n: number): number {
        frames.forEach((f) => (f.state = 'waiting'));
        frames.push({
          id: `sum-${n}`,
          label: 'sum',
          argText: `n=${n}`,
          waitingText: n === 0 ? 'base' : `${n} + sum(${n - 1})`,
          state: 'active',
        });
        emit('compare', 2, 2, `Enter sum(${n}).`, { n, depth: frames.length });
        if (n === 0) {
          frames[frames.length - 1].state = 'base';
          frames[frames.length - 1].returnValue = '0';
          emit('settled', 2, 2, 'Base case n == 0 returns 0.', { n: 0, returnVal: 0 });
          frames.pop();
          return 0;
        }
        const sub = run(n - 1);
        const res = n + sub;
        frames[frames.length - 1].state = 'returning';
        frames[frames.length - 1].returnValue = `${n} + ${sub} = ${res}`;
        emit('settled', 3, 3, `Unwind sum(${n}) = ${n} + ${sub} = ${res}.`, { n, returnVal: res });
        frames.pop();
        return res;
      }

      const total = run(3);
      frames.push({ id: 'sum-done', label: 'main', argText: 'sum(3)', returnValue: String(total), state: 'returning' });
      emit('done', 1, 4, `sum(3) complete: returned ${total}.`, { result: total });
      return steps;
    },
  },
  {
    id: 'rec-gcd',
    topic: 'recursion',
    name: 'Euclidean GCD',
    sourceRef: 'PDF 3 • §4.3 D p.34',
    pseudocode: [
      'Algorithm gcd(a, b)',
      '  if (b == 0) return a',
      '  else return gcd(b, a % b)',
    ],
    cppCode: [
      'int gcd(int a, int b) {',
      '  if (b == 0) return a;',
      '  else return gcd(b, a % b);',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'gcd(48, 18) = 6 (p.34)' },
      { id: 'alt', label: 'gcd(56, 42) = 14' },
    ],
    buildSteps: (presetId) => {
      const [initA, initB] = presetId === 'alt' ? [56, 42] : [48, 18];
      const frames: CallFrame[] = [];
      const steps: StepSnapshot[] = [];

      const emit = (op: StepSnapshot['op'], pLine: number, cLine: number, explanation: string, watch: Record<string, string | number>) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'call-stack',
          frames: frames.map((f) => ({ ...f })),
        });
      };

      function run(a: number, b: number, depth: number): number {
        frames.forEach((f) => (f.state = 'waiting'));
        frames.push({
          id: `gcd-${depth}`,
          label: 'gcd',
          argText: `${a}, ${b}`,
          waitingText: b === 0 ? 'base' : `gcd(${b}, ${a % b})`,
          state: 'active',
        });
        emit('compare', 2, 2, `Call gcd(${a}, ${b}): check if b == 0.`, { a, b, 'a%b': b === 0 ? '-' : a % b });
        if (b === 0) {
          frames[frames.length - 1].state = 'base';
          frames[frames.length - 1].returnValue = String(a);
          emit('settled', 2, 2, `b == 0: base case returns a = ${a}.`, { a, b: 0, returnVal: a });
          frames.pop();
          return a;
        }
        const res = run(b, a % b, depth + 1);
        frames[frames.length - 1].state = 'returning';
        frames[frames.length - 1].returnValue = String(res);
        emit('settled', 3, 3, `Pass GCD ${res} back up from gcd(${a}, ${b}).`, { a, b, returnVal: res });
        frames.pop();
        return res;
      }

      const ans = run(initA, initB, 0);
      frames.push({ id: 'gcd-main', label: 'main', argText: `gcd(${initA}, ${initB})`, returnValue: String(ans), state: 'returning' });
      emit('done', 1, 4, `Euclidean GCD finished: gcd(${initA}, ${initB}) = ${ans}.`, { result: ans });
      return steps;
    },
  },
  {
    id: 'rec-fib',
    topic: 'recursion',
    name: 'Fibonacci (Recursion Tree)',
    sourceRef: 'PDF 3 • §4.3 D p.34',
    pseudocode: [
      'Algorithm fib(n)',
      '  if (n == 0) return 0',
      '  if (n == 1) return 1',
      '  return fib(n - 1) + fib(n - 2)',
    ],
    cppCode: [
      'int fib(int n) {',
      '  if (n == 0) return 0;',
      '  if (n == 1) return 1;',
      '  return fib(n - 1) + fib(n - 2);',
      '}',
    ],
    presets: [
      { id: '4', label: 'fib(4) = 3' },
      { id: '3', label: 'fib(3) = 2' },
    ],
    buildSteps: (presetId) => {
      const startN = presetId === '3' ? 3 : 4;
      const frames: CallFrame[] = [];
      const treeNodes: TreeVisualNode[] = [];
      const steps: StepSnapshot[] = [];
      let uid = 0;

      const emit = (op: StepSnapshot['op'], pLine: number, cLine: number, explanation: string, watch: Record<string, string | number>) => {
        pushStep(steps, op, pLine, cLine, explanation, watch, {
          type: 'tree-call',
          variant: 'recursion-tree',
          frames: frames.map((f) => ({ ...f })),
          treeNodes: treeNodes.map((n) => ({ ...n })),
        });
      };

      function run(n: number, parentId: string | null): number {
        const id = `fib-${uid++}`;
        const node: TreeVisualNode = { id, label: `fib(${n})`, parentId, state: 'compare' };
        treeNodes.push(node);
        frames.forEach((f) => (f.state = 'waiting'));
        frames.push({
          id,
          label: 'fib',
          argText: `n=${n}`,
          waitingText: n <= 1 ? 'base' : `fib(${n - 1}) + fib(${n - 2})`,
          state: 'active',
        });

        emit('compare', n === 0 ? 2 : n === 1 ? 3 : 4, n === 0 ? 2 : n === 1 ? 3 : 4, `Call fib(${n}).`, { n, nodesVisited: treeNodes.length });

        if (n === 0 || n === 1) {
          node.sublabel = `= ${n}`;
          node.state = 'settled';
          frames[frames.length - 1].state = 'base';
          frames[frames.length - 1].returnValue = String(n);
          emit('settled', n === 0 ? 2 : 3, n === 0 ? 2 : 3, `Base case fib(${n}) returns ${n}.`, { n, returnVal: n });
          frames.pop();
          return n;
        }

        const left = run(n - 1, id);
        const right = run(n - 2, id);
        const total = left + right;
        node.sublabel = `= ${total}`;
        node.state = 'settled';
        frames[frames.length - 1].state = 'returning';
        frames[frames.length - 1].returnValue = `${left} + ${right} = ${total}`;
        emit('settled', 4, 4, `Combine fib(${n}) = ${left} + ${right} = ${total}.`, { n, left, right, returnVal: total });
        frames.pop();
        return total;
      }

      const ans = run(startN, null);
      frames.push({ id: 'fib-main', label: 'main', argText: `fib(${startN})`, returnValue: String(ans), state: 'returning' });
      emit('done', 1, 5, `Fibonacci recursion tree finished: fib(${startN}) = ${ans}.`, { result: ans, totalCalls: treeNodes.length });
      return steps;
    },
  },
];
