import type {
  AlgorithmDefinition,
  ExprToken,
  StackSlot,
  StepSnapshot,
} from '../types/algorithm';
import { pushStep } from './helpers';

function icpPost(ch: string): number {
  if (ch === '+' || ch === '-') return 1;
  if (ch === '*' || ch === '/' || ch === '%') return 2;
  if (ch === '^') return 4;
  if (ch === '(') return 5;
  return 0;
}

function ispPost(ch: string): number {
  if (ch === '+' || ch === '-') return 1;
  if (ch === '*' || ch === '/' || ch === '%') return 2;
  if (ch === '^') return 3;
  return 0;
}

function icpPre(ch: string): number {
  if (ch === '+' || ch === '-') return 1;
  if (ch === '*' || ch === '/' || ch === '%') return 2;
  if (ch === '^') return 3;
  if (ch === '(') return 5;
  return 0;
}

function ispPre(ch: string): number {
  if (ch === '+' || ch === '-') return 1;
  if (ch === '*' || ch === '/' || ch === '%') return 2;
  if (ch === '^') return 4;
  return 0;
}

function isOp(ch: string): boolean {
  return ch === '+' || ch === '-' || ch === '*' || ch === '/' || ch === '%' || ch === '^';
}

function buildTokenList(chars: string[], currentIdx: number, scanDir: 'ltr' | 'rtl'): ExprToken[] {
  return chars.map((ch, idx) => {
    const done = scanDir === 'ltr' ? idx < currentIdx : idx > currentIdx;
    return {
      id: `tok-${idx}`,
      text: ch,
      state: idx === currentIdx ? 'compare' : done ? 'eliminated' : 'default',
    };
  });
}

function makeStackSlots(items: string[], maxSize?: number, topState: StackSlot['state'] = 'settled'): StackSlot[] {
  if (maxSize !== undefined) {
    return Array.from({ length: maxSize }, (_, i) => ({
      id: `slot-${i}`,
      indexLabel: String(i),
      value: i < items.length ? items[i] : '',
      state: i === items.length - 1 ? topState : i < items.length ? 'default' : 'default',
    }));
  }
  return items.map((val, i) => ({
    id: `slot-${i}`,
    indexLabel: i === items.length - 1 ? 'top' : String(i),
    value: val,
    state: i === items.length - 1 ? topState : 'default',
  }));
}

export const STACK_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'stack-array',
    topic: 'stacks',
    name: 'Array Stack (Push / Pop)',
    sourceRef: 'PDF 3 • §1.5 p.5–6',
    pseudocode: [
      'Algorithm isFull():  if (top==MAXSIZE-1) return(1); else return(0);',
      'Algorithm isEmpty(): if (top==-1) return(1); else return(0);',
      'Algorithm push(item)',
      '{',
      '  if(!isFull()) { top=top+1; stack[top]=item; }',
      '  else print "Stack overflow";',
      '}',
      'Algorithm pop()',
      '{',
      '  if(!isEmpty()) { temp=stack[top]; top=top-1; return(temp); }',
      '  else print "Stack underflow";',
      '}',
    ],
    cppCode: [
      'void push(int item) {',
      '  if (top == MAXSIZE - 1) cout << "Stack overflow";',
      '  else stack[++top] = item;',
      '}',
      'int pop() {',
      '  if (top == -1) { cout << "Stack underflow"; return -1; }',
      '  int temp = stack[top--];',
      '  return temp;',
      '}',
    ],
    presets: [
      { id: 'max3', label: 'Trace MAXSIZE=3 (p.6)' },
      { id: 'slide', label: 'Push 50,25,78 & Pop×3' },
    ],
    buildSteps: (presetId) => {
      const MAX = presetId === 'slide' ? 5 : 3;
      const ops: ({ type: 'push'; val: number } | { type: 'pop' })[] =
        presetId === 'slide'
          ? [
              { type: 'push', val: 50 },
              { type: 'push', val: 25 },
              { type: 'push', val: 78 },
              { type: 'pop' },
              { type: 'pop' },
              { type: 'pop' },
            ]
          : [
              { type: 'push', val: 10 },
              { type: 'push', val: 20 },
              { type: 'push', val: 30 },
              { type: 'push', val: 40 },
              { type: 'pop' },
              { type: 'pop' },
              { type: 'pop' },
              { type: 'pop' },
            ];
      const stk: string[] = [];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        2,
        1,
        `Initialize empty array stack of MAXSIZE = ${MAX} with top = -1.`,
        { top: -1, MAXSIZE: MAX, isEmpty: 'true', isFull: 'false' },
        {
          type: 'stack-expr',
          mode: 'stack-array',
          stackTitle: `stack[0..${MAX - 1}]`,
          stackSlots: makeStackSlots(stk, MAX),
          topIndex: -1,
          maxSize: MAX,
        },
      );

      for (const act of ops) {
        if (act.type === 'push') {
          if (stk.length >= MAX) {
            pushStep(
              steps,
              'swap',
              6,
              2,
              `push(${act.val}) fails: top == MAXSIZE - 1 (${MAX - 1}) → Stack Overflow.`,
              { op: `push(${act.val})`, top: stk.length - 1, isFull: 'true' },
              {
                type: 'stack-expr',
                mode: 'stack-array',
                stackTitle: `stack[0..${MAX - 1}]`,
                stackSlots: makeStackSlots(stk, MAX, 'swap'),
                topIndex: stk.length - 1,
                maxSize: MAX,
                statusBanner: { text: `OVERFLOW on push(${act.val})`, role: 'error' },
              },
            );
          } else {
            stk.push(String(act.val));
            pushStep(
              steps,
              'swap',
              5,
              3,
              `push(${act.val}): increment top to ${stk.length - 1} and store ${act.val} at stack[${stk.length - 1}].`,
              { op: `push(${act.val})`, top: stk.length - 1, isFull: String(stk.length === MAX) },
              {
                type: 'stack-expr',
                mode: 'stack-array',
                stackTitle: `stack[0..${MAX - 1}]`,
                stackSlots: makeStackSlots(stk, MAX, 'swap'),
                topIndex: stk.length - 1,
                maxSize: MAX,
              },
            );
          }
        } else {
          if (stk.length === 0) {
            pushStep(
              steps,
              'swap',
              11,
              6,
              'pop() fails: top == -1 → Stack Underflow.',
              { op: 'pop()', top: -1, isEmpty: 'true' },
              {
                type: 'stack-expr',
                mode: 'stack-array',
                stackTitle: `stack[0..${MAX - 1}]`,
                stackSlots: makeStackSlots(stk, MAX),
                topIndex: -1,
                maxSize: MAX,
                statusBanner: { text: 'UNDERFLOW on pop()', role: 'error' },
              },
            );
          } else {
            const popped = stk.pop()!;
            pushStep(
              steps,
              'settled',
              10,
              7,
              `pop(): read ${popped} and decrement top to ${stk.length - 1}.`,
              { op: 'pop()', popped, top: stk.length - 1 },
              {
                type: 'stack-expr',
                mode: 'stack-array',
                stackTitle: `stack[0..${MAX - 1}]`,
                stackSlots: makeStackSlots(stk, MAX, 'settled'),
                topIndex: stk.length - 1,
                maxSize: MAX,
                statusBanner: { text: `Returned ${popped}`, role: 'settled' },
              },
            );
          }
        }
      }

      pushStep(
        steps,
        'done',
        12,
        9,
        'Array stack operations sequence finished.',
        { top: stk.length - 1, count: stk.length },
        {
          type: 'stack-expr',
          mode: 'stack-array',
          stackTitle: `stack[0..${MAX - 1}]`,
          stackSlots: makeStackSlots(stk, MAX),
          topIndex: stk.length - 1,
          maxSize: MAX,
        },
      );
      return steps;
    },
  },
  {
    id: 'stack-linked',
    topic: 'stacks',
    name: 'Linked Stack',
    sourceRef: 'PDF 3 • §1.6 p.6–7',
    pseudocode: [
      'struct stack { int data; stack *link; }; stack *top=NULL;',
      'void push(int val)',
      '{',
      '  temp=getnode(val);',
      '  if(top==NULL) top=temp;',
      '  else { temp->link=top; top=temp; }',
      '}',
      'int pop()',
      '{',
      '  if(top==NULL) print "stack empty";',
      '  else { temp=top; top=top->link; temp->link=NULL; free(temp); }',
      '}',
    ],
    cppCode: [
      'void push(int val) {',
      '  Node* temp = new Node{val, top};',
      '  top = temp;',
      '}',
      'int pop() {',
      '  if (top == nullptr) return -1;',
      '  Node* temp = top; int val = temp->data;',
      '  top = top->link; delete temp;',
      '  return val;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Push 30,20,10,40 & Pop (p.7)' }],
    buildSteps: () => {
      const nodes: { v: number; a: string }[] = [];
      let addr = 1000;
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        highlightTop = false,
      ) => {
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { top: nodes.length > 0 ? `@${nodes[0].a} (${nodes[0].v})` : 'NULL', size: nodes.length },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'ls',
                title: 'Linked Stack (insert/delete at head)',
                nodes: nodes.map((nd, idx) => ({
                  id: `ls-${nd.a}`,
                  addr: `@${nd.a}`,
                  fields: [
                    { key: 'data', value: String(nd.v) },
                    { key: 'link', value: idx + 1 < nodes.length ? nodes[idx + 1].a : 'NULL' },
                  ],
                  state: idx === 0 && highlightTop ? (op === 'swap' ? 'new' : 'settled') : 'default',
                })),
                pointers: [{ name: 'top', nodeId: nodes.length > 0 ? `ls-${nodes[0].a}` : null, role: 'swap' }],
              },
            ],
          },
        );
      };

      emit('compare', 1, 1, 'Empty linked stack: top = NULL.');
      for (const val of [30, 20, 10, 40]) {
        const a = String(addr);
        addr += 1000;
        const wasEmpty = nodes.length === 0;
        nodes.unshift({ v: val, a });
        emit('swap', wasEmpty ? 5 : 6, 3, `push(${val}): allocate @${a}, link temp->link = top, update top = @${a}.`, true);
      }

      const popped = nodes.shift()!;
      emit(
        'done',
        11,
        8,
        `pop(): save temp (@${popped.a}), advance top to @${nodes[0].a} (${nodes[0].v}), free(temp).`,
        true,
      );
      return steps;
    },
  },
  {
    id: 'two-stacks-array',
    topic: 'stacks',
    name: 'Two Stacks in One Array',
    sourceRef: 'PDF 3 • §1.7 p.7–8',
    wasPlainEnglish: true,
    textCode: [
      'Stack 1 starts at index 0 and grows upward (top1 = -1 initially).',
      'Stack 2 starts at index n - 1 and grows downward (top2 = n initially).',
      'push1(x): increment top1 and insert x at A[top1].',
      'push2(x): decrement top2 and insert x at A[top2].',
      'Overflow occurs only when the two tops meet: top1 + 1 == top2.',
    ],
    pseudocode: [],
    cppCode: [
      'int top1 = -1, top2 = n;',
      'void push1(int x) {',
      '  if (top1 + 1 == top2) cout << "Overflow";',
      '  else A[++top1] = x;',
      '}',
      'void push2(int x) {',
      '  if (top1 + 1 == top2) cout << "Overflow";',
      '  else A[--top2] = x;',
      '}',
      'void pop1() { if (top1 != -1) top1--; }',
      'void pop2() { if (top2 != n) top2++; }',
    ],
    presets: [{ id: 'slide', label: 'S1:[5,7,9], S2:[2,4] (p.8)' }],
    buildSteps: () => {
      const n = 8;
      const arr: (number | '')[] = Array(n).fill('');
      let top1 = -1;
      let top2 = n;
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        cLine: number,
        tLine: number,
        explanation: string,
        activeIdx?: number,
      ) => {
        pushStep(
          steps,
          op,
          1,
          cLine,
          explanation,
          { top1, top2, freeCells: top2 - top1 - 1 },
          {
            type: 'multi-array',
            rows: [
              {
                id: 'two-stk',
                title: 'Shared Array A[0..7]',
                items: arr.map((v, idx) => ({
                  id: `ts-${idx}`,
                  value: v,
                  state:
                    activeIdx === idx
                      ? 'swap'
                      : idx <= top1
                        ? 'compare'
                        : idx >= top2
                          ? 'settled'
                          : 'default',
                })),
                pointers: [
                  { name: 'top1', index: top1, role: 'check' },
                  { name: 'top2', index: top2, role: 'settled' },
                ],
                brackets: [
                  ...(top1 >= 0 ? [{ start: 0, end: top1, label: 'stack 1 →', role: 'check' as const }] : []),
                  ...(top2 < n ? [{ start: top2, end: n - 1, label: '← stack 2', role: 'settled' as const }] : []),
                ],
              },
            ],
          },
          tLine,
        );
      };

      emit('compare', 1, 1, 'Initialize top1 = -1 (grows right) and top2 = 8 (grows left) in one array.');
      for (const v of [5, 7, 9]) {
        top1 += 1;
        arr[top1] = v;
        emit('swap', 4, 3, `push1(${v}): advance top1 to ${top1} and write A[${top1}] = ${v}.`, top1);
      }
      for (const v of [2, 4]) {
        top2 -= 1;
        arr[top2] = v;
        emit('swap', 8, 4, `push2(${v}): decrement top2 to ${top2} and write A[${top2}] = ${v}.`, top2);
      }
      emit('done', 1, 5, `Shared-array state ready (free cells remaining = ${top2 - top1 - 1}).`);
      return steps;
    },
  },
  {
    id: 'stack-parenthesis',
    topic: 'stacks',
    name: 'Parenthesis Checking',
    sourceRef: 'PDF 3 • §2.1 p.9',
    wasPlainEnglish: true,
    textCode: [
      'Scan the expression from left to right.',
      'Push every opening bracket onto the stack.',
      'On every closing bracket, pop from stack and check if it matches.',
      'If the popped bracket does not match (or stack empty), not balanced.',
      'If all brackets match and stack is empty at end → balanced.',
    ],
    pseudocode: [],
    cppCode: [
      'bool checkBalanced(string expr) {',
      '  stack<char> s;',
      '  for (char ch : expr) {',
      '    if (ch == \'(\' || ch == \'[\' || ch == \'{\') s.push(ch);',
      '    else {',
      '      if (s.empty()) return false;',
      '      char open = s.top(); s.pop();',
      '      if (!matches(open, ch)) return false;',
      '    }',
      '  }',
      '  return s.empty();',
      '}',
    ],
    presets: [
      { id: 'balanced', label: '{ [ ( ) ] } (p.9)' },
      { id: 'mismatch', label: '( ] Mismatch' },
      { id: 'unclosed', label: '( ( ) Unclosed' },
    ],
    buildSteps: (presetId) => {
      const chars =
        presetId === 'mismatch'
          ? ['(', ']']
          : presetId === 'unclosed'
            ? ['(', '(', ')']
            : ['{', '[', '(', ')', ']', '}'];
      const matchMap: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
      const stk: string[] = [];
      const steps: StepSnapshot[] = [];

      for (let i = 0; i < chars.length; i++) {
        const ch = chars[i];
        if (ch === '(' || ch === '[' || ch === '{') {
          stk.push(ch);
          pushStep(
            steps,
            'swap',
            1,
            4,
            `Opening bracket '${ch}': push onto stack.`,
            { ch, stackSize: stk.length },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(chars, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Bracket Stack',
              stackSlots: makeStackSlots(stk, undefined, 'swap'),
              topIndex: stk.length - 1,
            },
            2,
          );
        } else {
          const open = stk.pop()!;
          const ok = open === matchMap[ch];
          if (!ok) {
            pushStep(
              steps,
              'done',
              1,
              8,
              `Closing '${ch}' does not match popped '${open}': NOT BALANCED.`,
              { ch, popped: open, balanced: 'false' },
              {
                type: 'stack-expr',
                mode: 'expr-convert',
                tokens: buildTokenList(chars, i, 'ltr'),
                tokenIndex: i,
                stackTitle: 'Bracket Stack',
                stackSlots: makeStackSlots(stk),
                topIndex: stk.length - 1,
                statusBanner: { text: `Mismatch: '${open}' vs '${ch}' → Not balanced`, role: 'error' },
              },
              4,
            );
            return steps;
          }
          pushStep(
            steps,
            'settled',
            1,
            7,
            `Closing '${ch}' matches popped '${open}'.`,
            { ch, popped: open, stackSize: stk.length },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(chars, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Bracket Stack',
              stackSlots: makeStackSlots(stk),
              topIndex: stk.length - 1,
              statusBanner: { text: `Matched '${open}' with '${ch}'`, role: 'settled' },
            },
            3,
          );
        }
      }

      const balanced = stk.length === 0;
      pushStep(
        steps,
        'done',
        1,
        11,
        balanced ? 'End of expression and stack is empty → BALANCED.' : 'End of expression but stack is non-empty → NOT BALANCED.',
        { stackSize: stk.length, balanced: String(balanced) },
        {
          type: 'stack-expr',
          mode: 'expr-convert',
          tokens: buildTokenList(chars, chars.length, 'ltr'),
          stackTitle: 'Bracket Stack',
          stackSlots: makeStackSlots(stk),
          topIndex: stk.length - 1,
          statusBanner: {
            text: balanced ? 'Balanced ✓' : 'Not balanced (unclosed brackets)',
            role: balanced ? 'settled' : 'error',
          },
        },
        5,
      );
      return steps;
    },
  },
  {
    id: 'stack-dec-to-bin',
    topic: 'stacks',
    name: 'Decimal to Binary',
    sourceRef: 'PDF 3 • §2.1 p.9',
    wasPlainEnglish: true,
    textCode: [
      'Divide the decimal number repeatedly by 2.',
      'Push each remainder onto the stack.',
      'Continue dividing quotient by 2 until quotient becomes 0.',
      'Pop all remainders from the stack one by one.',
      'The popped sequence gives the equivalent binary number.',
    ],
    pseudocode: [],
    cppCode: [
      'void decToBinary(int n) {',
      '  stack<int> s;',
      '  while (n > 0) {',
      '    s.push(n % 2);',
      '    n /= 2;',
      '  }',
      '  while (!s.empty()) {',
      '    cout << s.top(); s.pop();',
      '  }',
      '}',
    ],
    presets: [
      { id: '13', label: 'Decimal 13 (p.9)' },
      { id: '25', label: 'Decimal 25' },
    ],
    buildSteps: (presetId) => {
      let n = presetId === '25' ? 25 : 13;
      const stk: string[] = [];
      const out: string[] = [];
      const steps: StepSnapshot[] = [];

      while (n > 0) {
        const rem = n % 2;
        const nextN = Math.floor(n / 2);
        stk.push(String(rem));
        pushStep(
          steps,
          'swap',
          1,
          4,
          `${n} ÷ 2 = ${nextN} remainder ${rem}: push ${rem} onto the stack.`,
          { n, rem, nextN },
          {
            type: 'stack-expr',
            mode: 'expr-convert',
            stackTitle: 'Remainder Stack',
            stackSlots: makeStackSlots(stk, undefined, 'swap'),
            topIndex: stk.length - 1,
            auxBadges: [{ label: 'Division', value: `${n} ÷ 2 = ${nextN} (r=${rem})`, role: 'swap' }],
            outputLabel: 'Binary Output',
            outputTokens: [...out],
          },
          2,
        );
        n = nextN;
      }

      while (stk.length > 0) {
        const bit = stk.pop()!;
        out.push(bit);
        pushStep(
          steps,
          'settled',
          1,
          8,
          `Pop bit ${bit} from stack and append to binary result.`,
          { popped: bit, binary: out.join('') },
          {
            type: 'stack-expr',
            mode: 'expr-convert',
            stackTitle: 'Remainder Stack',
            stackSlots: makeStackSlots(stk),
            topIndex: stk.length - 1,
            outputLabel: 'Binary Output',
            outputTokens: [...out],
          },
          4,
        );
      }

      pushStep(
        steps,
        'done',
        1,
        10,
        `Stack empty: binary representation is ${out.join('')}.`,
        { binary: out.join('') },
        {
          type: 'stack-expr',
          mode: 'expr-convert',
          stackTitle: 'Remainder Stack',
          stackSlots: [],
          topIndex: -1,
          outputLabel: 'Binary Output',
          outputTokens: [...out],
          statusBanner: { text: `Result: ${out.join('')}`, role: 'settled' },
        },
        5,
      );
      return steps;
    },
  },
  {
    id: 'stack-reverse-string',
    topic: 'stacks',
    name: 'String Reversal',
    sourceRef: 'PDF 3 • §2.1 p.9',
    wasPlainEnglish: true,
    textCode: [
      'Push every character of the string onto the stack one by one.',
      'Continue until all characters of the string are pushed.',
      'Pop all characters from the stack one by one.',
      'Due to LIFO property, the string comes out in reverse order.',
    ],
    pseudocode: [],
    cppCode: [
      'string reverseString(string str) {',
      '  stack<char> s;',
      '  for (char ch : str) s.push(ch);',
      '  for (int i = 0; !s.empty(); i++) {',
      '    str[i] = s.top(); s.pop();',
      '  }',
      '  return str;',
      '}',
    ],
    presets: [{ id: 'abc', label: 'Reverse "STACK"' }],
    buildSteps: () => {
      const chars = ['S', 'T', 'A', 'C', 'K'];
      const stk: string[] = [];
      const out: string[] = [];
      const steps: StepSnapshot[] = [];

      chars.forEach((ch, idx) => {
        stk.push(ch);
        pushStep(
          steps,
          'swap',
          1,
          3,
          `Push '${ch}' onto stack.`,
          { ch, stackSize: stk.length },
          {
            type: 'stack-expr',
            mode: 'expr-convert',
            tokens: buildTokenList(chars, idx, 'ltr'),
            tokenIndex: idx,
            stackTitle: 'Char Stack',
            stackSlots: makeStackSlots(stk, undefined, 'swap'),
            topIndex: stk.length - 1,
            outputLabel: 'Reversed String',
            outputTokens: [...out],
          },
          1,
        );
      });

      while (stk.length > 0) {
        const ch = stk.pop()!;
        out.push(ch);
        pushStep(
          steps,
          'settled',
          1,
          5,
          `Pop '${ch}' and write to str[${out.length - 1}].`,
          { i: out.length - 1, popped: ch, out: out.join('') },
          {
            type: 'stack-expr',
            mode: 'expr-convert',
            tokens: buildTokenList(chars, chars.length, 'ltr'),
            stackTitle: 'Char Stack',
            stackSlots: makeStackSlots(stk),
            topIndex: stk.length - 1,
            outputLabel: 'Reversed String',
            outputTokens: [...out],
          },
          3,
        );
      }

      pushStep(
        steps,
        'done',
        1,
        7,
        `Reversal complete: "${out.join('')}".`,
        { result: out.join('') },
        {
          type: 'stack-expr',
          mode: 'expr-convert',
          tokens: buildTokenList(chars, chars.length, 'ltr'),
          stackTitle: 'Char Stack',
          stackSlots: [],
          topIndex: -1,
          outputLabel: 'Reversed String',
          outputTokens: [...out],
          statusBanner: { text: `Reversed: ${out.join('')}`, role: 'settled' },
        },
        4,
      );
      return steps;
    },
  },
  {
    id: 'infix-to-postfix',
    topic: 'stacks',
    name: 'Infix to Postfix',
    sourceRef: 'PDF 3 • §2.4–2.5 p.12–15',
    pseudocode: [
      'Algorithm in_post(inexp[])',
      '{',
      '  for i = 0 to len(inexp)-1',
      '  {',
      '    tkn = inexp[i];',
      '    if(tkn is operand) print tkn;',
      '    else if(tkn == \'(\') push(\'(\');',
      '    else if(tkn == \')\')',
      '      while((x = pop()) != \'(\') print x;',
      '    else',
      '    {',
      '      while(!empty() && isp(top()) >= icp(tkn))',
      '        print pop();',
      '      push(tkn);',
      '    }',
      '  }',
      '  while(!empty()) print pop();',
      '}',
    ],
    cppCode: [
      'string in_post(string inexp) {',
      '  stack<char> stk; string postexp = "";',
      '  for (char tkn : inexp) {',
      '    if (isalnum(tkn)) postexp += tkn;',
      '    else if (tkn == \'(\') stk.push(\'(\');',
      '    else if (tkn == \')\') {',
      '      while (!stk.empty() && stk.top() != \'(\') { postexp += stk.top(); stk.pop(); }',
      '      if (!stk.empty()) stk.pop();',
      '    } else {',
      '      while (!stk.empty() && isp(stk.top()) >= icp(tkn)) {',
      '        postexp += stk.top(); stk.pop();',
      '      }',
      '      stk.push(tkn);',
      '    }',
      '  }',
      '  while (!stk.empty()) { postexp += stk.top(); stk.pop(); }',
      '  return postexp;',
      '}',
    ],
    presets: [
      { id: 'ex1', label: 'A*(B+C)-D/E (p.13)' },
      { id: 'ex2', label: '(a+b-c)*d-(e+f) (p.14)' },
      { id: 'ex3', label: '2*3/(2-1)+5*3 (p.14)' },
      { id: 'pow', label: 'A^B^C (p.34)' },
    ],
    buildSteps: (presetId) => {
      const exprStr =
        presetId === 'ex2'
          ? '(a+b-c)*d-(e+f)'
          : presetId === 'ex3'
            ? '2*3/(2-1)+5*3'
            : presetId === 'pow'
              ? 'A^B^C'
              : 'A*(B+C)-D/E';
      const tokens = exprStr.split('');
      const stk: string[] = [];
      const out: string[] = [];
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        i: number,
        aux?: { label: string; value: string; role?: 'check' | 'swap' | 'settled' }[],
      ) => {
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          { token: tokens[i] ?? 'end', stack: stk.join('') || 'empty', postexp: out.join('') || '(empty)' },
          {
            type: 'stack-expr',
            mode: 'expr-convert',
            tokens: buildTokenList(tokens, i, 'ltr'),
            tokenIndex: i,
            stackTitle: 'Operator Stack',
            stackSlots: makeStackSlots(stk, undefined, op === 'swap' ? 'swap' : 'settled'),
            topIndex: stk.length - 1,
            auxBadges: aux,
            outputLabel: 'postexp[]',
            outputTokens: [...out],
          },
        );
      };

      for (let i = 0; i < tokens.length; i++) {
        const tkn = tokens[i];
        if (!isOp(tkn) && tkn !== '(' && tkn !== ')') {
          out.push(tkn);
          emit('settled', 6, 4, `Operand '${tkn}': append directly to postexp.`, i);
        } else if (tkn === '(') {
          stk.push('(');
          emit('swap', 7, 5, "Left '(' has ICP 5 (highest): push '(' onto stack (ISP becomes 0).", i, [
            { label: "icp('(')", value: '5', role: 'swap' },
          ]);
        } else if (tkn === ')') {
          while (stk.length > 0 && stk[stk.length - 1] !== '(') {
            const popped = stk.pop()!;
            out.push(popped);
            emit('swap', 9, 7, `Right ')': pop '${popped}' from stack to output until matching '('.`, i);
          }
          if (stk.length > 0 && stk[stk.length - 1] === '(') {
            stk.pop();
            emit('settled', 9, 8, "Discard matching '(' and ')' pair.", i);
          }
        } else {
          while (stk.length > 0 && ispPost(stk[stk.length - 1]) >= icpPost(tkn)) {
            const topOp = stk[stk.length - 1];
            const ispVal = ispPost(topOp);
            const icpVal = icpPost(tkn);
            stk.pop();
            out.push(topOp);
            emit(
              'swap',
              13,
              11,
              `isp('${topOp}')=${ispVal} >= icp('${tkn}')=${icpVal}: pop '${topOp}' to postexp.`,
              i,
              [
                { label: `isp('${topOp}')`, value: String(ispVal), role: 'check' },
                { label: `icp('${tkn}')`, value: String(icpVal), role: 'swap' },
              ],
            );
          }
          stk.push(tkn);
          emit('swap', 14, 13, `Push operator '${tkn}' (icp=${icpPost(tkn)}) onto stack.`, i, [
            { label: `icp('${tkn}')`, value: String(icpPost(tkn)), role: 'swap' },
          ]);
        }
      }

      while (stk.length > 0) {
        const p = stk.pop()!;
        out.push(p);
        emit('swap', 17, 16, `End of input: pop remaining '${p}' to postexp.`, tokens.length);
      }

      emit('done', 17, 17, `Infix to Postfix complete: ${out.join('')}.`, tokens.length);
      return steps;
    },
  },
  {
    id: 'infix-to-prefix',
    topic: 'stacks',
    name: 'Infix to Prefix',
    sourceRef: 'PDF 3 • §2.6 p.15–17',
    pseudocode: [
      'Algorithm in_pre(inexp[])',
      '  rev = reverse(inexp) and swap "(" <-> ")"',
      '  for each tkn in rev do',
      '    if (tkn is operand) append(pre_exp, tkn)',
      '    else if (tkn == "(") push("(")',
      '    else if (tkn == ")") pop until "("',
      '    else // operator (ISP(^)=4, ICP(^)=3)',
      '      while (!empty() && isp(top()) > icp(tkn))',
      '        append(pre_exp, pop())',
      '      push(tkn)',
      '  pop remaining and reverse(pre_exp)',
    ],
    cppCode: [
      'string in_pre(string inexp) {',
      '  string rev = reverseSwapParens(inexp), pre = "";',
      '  stack<char> stk;',
      '  for (char tkn : rev) {',
      '    if (isalnum(tkn)) pre += tkn;',
      '    else if (tkn == \'(\') stk.push(\'(\');',
      '    else if (tkn == \')\') { while (!stk.empty() && stk.top() != \'(\') { pre += stk.top(); stk.pop(); } if (!stk.empty()) stk.pop(); }',
      '    else {',
      '      while (!stk.empty() && ispPre(stk.top()) > icpPre(tkn)) {',
      '        pre += stk.top(); stk.pop();',
      '      }',
      '      stk.push(tkn);',
      '    }',
      '  }',
      '  while (!stk.empty()) { pre += stk.top(); stk.pop(); }',
      '  reverse(pre.begin(), pre.end()); return pre;',
      '}',
    ],
    presets: [
      { id: 'ex1', label: '(A+B^C)*D+E^5 (p.16)' },
      { id: 'ex2', label: 'A+B*C+D/E (p.16)' },
    ],
    buildSteps: (presetId) => {
      const orig = presetId === 'ex2' ? 'A+B*C+D/E' : '(A+B^C)*D+E^5';
      const revTokens = orig
        .split('')
        .reverse()
        .map((c) => (c === '(' ? ')' : c === ')' ? '(' : c));
      const stk: string[] = [];
      const out: string[] = [];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        2,
        2,
        `Reverse "${orig}" and swap brackets → "${revTokens.join('')}".`,
        { original: orig, reversed: revTokens.join('') },
        {
          type: 'stack-expr',
          mode: 'expr-convert',
          tokens: buildTokenList(revTokens, 0, 'ltr'),
          tokenIndex: 0,
          stackTitle: 'Operator Stack',
          stackSlots: [],
          topIndex: -1,
          outputLabel: 'pre_exp[] (before reverse)',
          outputTokens: [],
        },
      );

      for (let i = 0; i < revTokens.length; i++) {
        const tkn = revTokens[i];
        if (!isOp(tkn) && tkn !== '(' && tkn !== ')') {
          out.push(tkn);
          pushStep(
            steps,
            'settled',
            4,
            5,
            `Operand '${tkn}': append to pre_exp.`,
            { token: tkn, pre_exp: out.join('') },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(revTokens, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Operator Stack',
              stackSlots: makeStackSlots(stk),
              topIndex: stk.length - 1,
              outputLabel: 'pre_exp[]',
              outputTokens: [...out],
            },
          );
        } else if (tkn === '(') {
          stk.push('(');
          pushStep(
            steps,
            'swap',
            5,
            6,
            "Push '(' onto stack.",
            { token: tkn, stack: stk.join('') },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(revTokens, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Operator Stack',
              stackSlots: makeStackSlots(stk, undefined, 'swap'),
              topIndex: stk.length - 1,
              outputLabel: 'pre_exp[]',
              outputTokens: [...out],
            },
          );
        } else if (tkn === ')') {
          while (stk.length > 0 && stk[stk.length - 1] !== '(') {
            out.push(stk.pop()!);
          }
          if (stk.length > 0 && stk[stk.length - 1] === '(') stk.pop();
          pushStep(
            steps,
            'swap',
            6,
            7,
            "Pop operators until '(' and discard matching bracket pair.",
            { token: tkn, pre_exp: out.join('') },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(revTokens, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Operator Stack',
              stackSlots: makeStackSlots(stk),
              topIndex: stk.length - 1,
              outputLabel: 'pre_exp[]',
              outputTokens: [...out],
            },
          );
        } else {
          while (stk.length > 0 && ispPre(stk[stk.length - 1]) > icpPre(tkn)) {
            const topOp = stk.pop()!;
            out.push(topOp);
            pushStep(
              steps,
              'swap',
              9,
              10,
              `isp('${topOp}')=${ispPre(topOp)} > icp('${tkn}')=${icpPre(tkn)}: pop '${topOp}' to pre_exp.`,
              { token: tkn, popped: topOp, stack: stk.join('') || 'empty', pre_exp: out.join('') },
              {
                type: 'stack-expr',
                mode: 'expr-convert',
                tokens: buildTokenList(revTokens, i, 'ltr'),
                tokenIndex: i,
                stackTitle: 'Operator Stack',
                stackSlots: makeStackSlots(stk),
                topIndex: stk.length - 1,
                auxBadges: [
                  { label: `isp('${topOp}')`, value: String(ispPre(topOp)), role: 'check' },
                  { label: `icp('${tkn}')`, value: String(icpPre(tkn)), role: 'swap' },
                ],
                outputLabel: 'pre_exp[]',
                outputTokens: [...out],
              },
            );
          }
          stk.push(tkn);
          pushStep(
            steps,
            'swap',
            10,
            12,
            `Push operator '${tkn}' (icp=${icpPre(tkn)}) onto stack.`,
            { token: tkn, stack: stk.join(''), pre_exp: out.join('') },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(revTokens, i, 'ltr'),
              tokenIndex: i,
              stackTitle: 'Operator Stack',
              stackSlots: makeStackSlots(stk, undefined, 'swap'),
              topIndex: stk.length - 1,
              outputLabel: 'pre_exp[]',
              outputTokens: [...out],
            },
          );
        }
      }

      while (stk.length > 0) out.push(stk.pop()!);
      const finalPrefix = [...out].reverse();
      pushStep(
        steps,
        'done',
        11,
        16,
        `Pop remaining stack and reverse pre_exp → final prefix: ${finalPrefix.join('')}.`,
        { pre_exp: out.join(''), prefix: finalPrefix.join('') },
        {
          type: 'stack-expr',
          mode: 'expr-convert',
          tokens: buildTokenList(revTokens, revTokens.length, 'ltr'),
          stackTitle: 'Operator Stack',
          stackSlots: [],
          topIndex: -1,
          outputLabel: 'Final Reversed Prefix',
          outputTokens: finalPrefix,
          statusBanner: { text: `Prefix: ${finalPrefix.join('')}`, role: 'settled' },
        },
      );
      return steps;
    },
  },
  ...(['postfix-to-infix', 'postfix-to-prefix', 'prefix-to-infix', 'prefix-to-postfix'] as const).map(
    (convId): AlgorithmDefinition => {
      const meta = {
        'postfix-to-infix': {
          name: 'Postfix to Infix',
          expr: 'ABC*+DE/-',
          scan: 'ltr' as const,
          pseudo: [
            'Algorithm Post_infx(E)',
            '  for i = 0 to len(E) - 1 do',
            '    x = E[i]',
            '    if (x is operand) push(x)',
            '    else // operator',
            '      op2 = pop(); op1 = pop()',
            '      push("(" + op1 + x + op2 + ")")',
          ],
          cpp: [
            'string postToInfix(string E) {',
            '  stack<string> s;',
            '  for (char x : E) {',
            '    if (isalnum(x)) s.push(string(1, x));',
            '    else {',
            '      string op2 = s.top(); s.pop();',
            '      string op1 = s.top(); s.pop();',
            '      s.push("(" + op1 + x + op2 + ")");',
            '    }',
            '  }',
            '  return s.top();',
            '}',
          ],
          combine: (op1: string, op2: string, x: string) => `(${op1}${x}${op2})`,
        },
        'postfix-to-prefix': {
          name: 'Postfix to Prefix',
          expr: 'ABC*+DE/-',
          scan: 'ltr' as const,
          pseudo: [
            'Algorithm Post_pre(E)',
            '  for i = 0 to len(E) - 1 do',
            '    x = E[i]',
            '    if (x is operand) push(x)',
            '    else // operator',
            '      op2 = pop(); op1 = pop()',
            '      push(x + op1 + op2)',
          ],
          cpp: [
            'string postToPrefix(string E) {',
            '  stack<string> s;',
            '  for (char x : E) {',
            '    if (isalnum(x)) s.push(string(1, x));',
            '    else {',
            '      string op2 = s.top(); s.pop();',
            '      string op1 = s.top(); s.pop();',
            '      s.push(string(1, x) + op1 + op2);',
            '    }',
            '  }',
            '  return s.top();',
            '}',
          ],
          combine: (op1: string, op2: string, x: string) => `${x}${op1}${op2}`,
        },
        'prefix-to-infix': {
          name: 'Prefix to Infix',
          expr: '+*AB/CD',
          scan: 'rtl' as const,
          pseudo: [
            'Algorithm Pre_infx(E)',
            '  for i = len(E) - 1 downto 0 do',
            '    x = E[i]',
            '    if (x is operand) push(x)',
            '    else // operator',
            '      op1 = pop(); op2 = pop()',
            '      push("(" + op1 + x + op2 + ")")',
          ],
          cpp: [
            'string preToInfix(string E) {',
            '  stack<string> s;',
            '  for (int i = E.size() - 1; i >= 0; i--) {',
            '    if (isalnum(E[i])) s.push(string(1, E[i]));',
            '    else {',
            '      string op1 = s.top(); s.pop();',
            '      string op2 = s.top(); s.pop();',
            '      s.push("(" + op1 + E[i] + op2 + ")");',
            '    }',
            '  }',
            '  return s.top();',
            '}',
          ],
          combine: (op1: string, op2: string, x: string) => `(${op1}${x}${op2})`,
        },
        'prefix-to-postfix': {
          name: 'Prefix to Postfix',
          expr: '+*AB/CD',
          scan: 'rtl' as const,
          pseudo: [
            'Algorithm pre_post(E)',
            '  for i = len(E) - 1 downto 0 do',
            '    x = E[i]',
            '    if (x is operand) push(x)',
            '    else // operator',
            '      op1 = pop(); op2 = pop()',
            '      push(op1 + op2 + x)',
          ],
          cpp: [
            'string preToPostfix(string E) {',
            '  stack<string> s;',
            '  for (int i = E.size() - 1; i >= 0; i--) {',
            '    if (isalnum(E[i])) s.push(string(1, E[i]));',
            '    else {',
            '      string op1 = s.top(); s.pop();',
            '      string op2 = s.top(); s.pop();',
            '      s.push(op1 + op2 + E[i]);',
            '    }',
            '  }',
            '  return s.top();',
            '}',
          ],
          combine: (op1: string, op2: string, x: string) => `${op1}${op2}${x}`,
        },
      }[convId];

      return {
        id: convId,
        topic: 'stacks',
        name: meta.name,
        sourceRef: 'PDF 3 • §2.7 p.17–18',
        pseudocode: meta.pseudo,
        cppCode: meta.cpp,
        presets: [{ id: 'slide', label: meta.expr }],
        buildSteps: () => {
          const chars = meta.expr.split('');
          const stk: string[] = [];
          const steps: StepSnapshot[] = [];
          const indices =
            meta.scan === 'ltr'
              ? chars.map((_, idx) => idx)
              : chars.map((_, idx) => chars.length - 1 - idx);

          for (const idx of indices) {
            const x = chars[idx];
            if (!isOp(x)) {
              stk.push(x);
              pushStep(
                steps,
                'settled',
                4,
                4,
                `Operand '${x}': push string "${x}" onto stack.`,
                { x, stackTop: x },
                {
                  type: 'stack-expr',
                  mode: 'expr-convert',
                  tokens: buildTokenList(chars, idx, meta.scan),
                  tokenIndex: idx,
                  scanDir: meta.scan,
                  stackTitle: 'String Stack',
                  stackSlots: makeStackSlots(stk, undefined, 'settled'),
                  topIndex: stk.length - 1,
                },
              );
            } else {
              const first = stk.pop()!;
              const second = stk.pop()!;
              const op1 = meta.scan === 'ltr' ? second : first;
              const op2 = meta.scan === 'ltr' ? first : second;
              const combined = meta.combine(op1, op2, x);
              stk.push(combined);
              pushStep(
                steps,
                'swap',
                7,
                8,
                `Operator '${x}': pop op1="${op1}", op2="${op2}" and push "${combined}".`,
                { x, op1, op2, combined },
                {
                  type: 'stack-expr',
                  mode: 'expr-convert',
                  tokens: buildTokenList(chars, idx, meta.scan),
                  tokenIndex: idx,
                  scanDir: meta.scan,
                  stackTitle: 'String Stack',
                  stackSlots: makeStackSlots(stk, undefined, 'swap'),
                  topIndex: stk.length - 1,
                  aluBox: { left: op1, op: x, right: op2, result: combined },
                },
              );
            }
          }

          pushStep(
            steps,
            'done',
            1,
            11,
            `Conversion complete: single string remaining on stack is "${stk[0]}".`,
            { result: stk[0] },
            {
              type: 'stack-expr',
              mode: 'expr-convert',
              tokens: buildTokenList(chars, meta.scan === 'ltr' ? chars.length : -1, meta.scan),
              scanDir: meta.scan,
              stackTitle: 'String Stack',
              stackSlots: makeStackSlots(stk, undefined, 'settled'),
              topIndex: 0,
              statusBanner: { text: `Result: ${stk[0]}`, role: 'settled' },
            },
          );
          return steps;
        },
      };
    },
  ),
  {
    id: 'postfix-eval',
    topic: 'stacks',
    name: 'Postfix Evaluation',
    sourceRef: 'PDF 3 • §2.8 p.19–20',
    pseudocode: [
      'opndstk = empty stack;',
      'WHILE more input items exist',
      '{',
      '  symb = next input item;',
      '  if (symb is an operand)',
      '    push(opndstk, symb);',
      '  else',
      '  {',
      '    opnd2 = pop(opndstk);',
      '    opnd1 = pop(opndstk);',
      '    value = result of applying symb to opnd1 and opnd2;',
      '    push(opndstk, value);',
      '  }',
      '}',
      'Result = pop(opndstk);',
    ],
    cppCode: [
      'int evalPostfix(vector<string> expr) {',
      '  stack<int> opndstk;',
      '  for (string symb : expr) {',
      '    if (isdigit(symb[0])) opndstk.push(stoi(symb));',
      '    else {',
      '      int opnd2 = opndstk.top(); opndstk.pop();',
      '      int opnd1 = opndstk.top(); opndstk.pop();',
      '      opndstk.push(applyOp(opnd1, symb[0], opnd2));',
      '    }',
      '  }',
      '  return opndstk.top();',
      '}',
    ],
    presets: [
      { id: 'fig', label: '4 5 + 7 2 - * = 45 (p.19)' },
      { id: 'neg', label: '2 3 1 * + 9 - = -4 (p.34)' },
      { id: 'big', label: '6 2 3 + - 3 8 2 / + * 2 ^ 3 + = 52' },
    ],
    buildSteps: (presetId) => {
      const expr =
        presetId === 'neg'
          ? ['2', '3', '1', '*', '+', '9', '-']
          : presetId === 'big'
            ? ['6', '2', '3', '+', '-', '3', '8', '2', '/', '+', '*', '2', '^', '3', '+']
            : ['4', '5', '+', '7', '2', '-', '*'];
      const stk: number[] = [];
      const steps: StepSnapshot[] = [];

      const apply = (a: number, op: string, b: number) =>
        op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? Math.trunc(a / b) : Math.pow(a, b);

      expr.forEach((tok, idx) => {
        if (!isOp(tok)) {
          stk.push(Number(tok));
          pushStep(
            steps,
            'settled',
            6,
            4,
            `Operand ${tok}: push onto operand stack opndstk.`,
            { symb: tok, opndstk: stk.join(', ') },
            {
              type: 'stack-expr',
              mode: 'expr-eval',
              tokens: buildTokenList(expr, idx, 'ltr'),
              tokenIndex: idx,
              stackTitle: 'opndstk',
              stackSlots: makeStackSlots(stk.map(String), undefined, 'settled'),
              topIndex: stk.length - 1,
            },
          );
        } else {
          const opnd2 = stk.pop()!;
          const opnd1 = stk.pop()!;
          const value = apply(opnd1, tok, opnd2);
          stk.push(value);
          pushStep(
            steps,
            'swap',
            12,
            8,
            `Operator '${tok}': pop opnd2=${opnd2}, opnd1=${opnd1}, compute ${opnd1} ${tok} ${opnd2} = ${value} and push.`,
            { symb: tok, opnd1, opnd2, value },
            {
              type: 'stack-expr',
              mode: 'expr-eval',
              tokens: buildTokenList(expr, idx, 'ltr'),
              tokenIndex: idx,
              stackTitle: 'opndstk',
              stackSlots: makeStackSlots(stk.map(String), undefined, 'swap'),
              topIndex: stk.length - 1,
              aluBox: { left: String(opnd1), op: tok, right: String(opnd2), result: String(value) },
            },
          );
        }
      });

      pushStep(
        steps,
        'done',
        15,
        11,
        `Expression evaluated: Result = pop(opndstk) = ${stk[0]}.`,
        { result: stk[0] },
        {
          type: 'stack-expr',
          mode: 'expr-eval',
          tokens: buildTokenList(expr, expr.length, 'ltr'),
          stackTitle: 'opndstk',
          stackSlots: makeStackSlots(stk.map(String), undefined, 'settled'),
          topIndex: 0,
          statusBanner: { text: `Result = ${stk[0]}`, role: 'settled' },
        },
      );
      return steps;
    },
  },
  {
    id: 'prefix-eval',
    topic: 'stacks',
    name: 'Prefix Evaluation',
    sourceRef: 'PDF 3 • §2.8 p.19–20',
    wasPlainEnglish: true,
    textCode: [
      'Scan the prefix expression from right to left.',
      'If the scanned symbol is an operand, push it onto opndstk.',
      'If the symbol is an operator, pop opnd1 (first popped) then opnd2.',
      'Evaluate (opnd1 symb opnd2) and push the result onto opndstk.',
      'After scanning all items, Result = pop(opndstk).',
    ],
    pseudocode: [],
    cppCode: [
      'int evalPrefix(vector<string> expr) {',
      '  stack<int> opndstk;',
      '  for (int i = expr.size() - 1; i >= 0; i--) {',
      '    string symb = expr[i];',
      '    if (isdigit(symb[0])) opndstk.push(stoi(symb));',
      '    else {',
      '      int opnd1 = opndstk.top(); opndstk.pop();',
      '      int opnd2 = opndstk.top(); opndstk.pop();',
      '      opndstk.push(applyOp(opnd1, symb[0], opnd2));',
      '    }',
      '  }',
      '  return opndstk.top();',
      '}',
    ],
    presets: [
      { id: 'slide', label: '+ * 2 3 4 = 10 (p.20)' },
      { id: 'div', label: '- + 8 / 6 2 3 = 8' },
    ],
    buildSteps: (presetId) => {
      const expr = presetId === 'div' ? ['-', '+', '8', '/', '6', '2', '3'] : ['+', '*', '2', '3', '4'];
      const stk: number[] = [];
      const steps: StepSnapshot[] = [];
      const apply = (a: number, op: string, b: number) =>
        op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : op === '/' ? Math.trunc(a / b) : Math.pow(a, b);

      for (let i = expr.length - 1; i >= 0; i--) {
        const tok = expr[i];
        if (!isOp(tok)) {
          stk.push(Number(tok));
          pushStep(
            steps,
            'settled',
            1,
            5,
            `Scan right-to-left: push operand ${tok} onto opndstk.`,
            { i, symb: tok, opndstk: stk.join(', ') },
            {
              type: 'stack-expr',
              mode: 'expr-eval',
              tokens: buildTokenList(expr, i, 'rtl'),
              tokenIndex: i,
              scanDir: 'rtl',
              stackTitle: 'opndstk',
              stackSlots: makeStackSlots(stk.map(String), undefined, 'settled'),
              topIndex: stk.length - 1,
            },
            2,
          );
        } else {
          const opnd1 = stk.pop()!;
          const opnd2 = stk.pop()!;
          const value = apply(opnd1, tok, opnd2);
          stk.push(value);
          pushStep(
            steps,
            'swap',
            1,
            9,
            `Operator '${tok}': pop opnd1=${opnd1}, then opnd2=${opnd2}, push ${opnd1} ${tok} ${opnd2} = ${value}.`,
            { i, symb: tok, opnd1, opnd2, value },
            {
              type: 'stack-expr',
              mode: 'expr-eval',
              tokens: buildTokenList(expr, i, 'rtl'),
              tokenIndex: i,
              scanDir: 'rtl',
              stackTitle: 'opndstk',
              stackSlots: makeStackSlots(stk.map(String), undefined, 'swap'),
              topIndex: stk.length - 1,
              aluBox: { left: String(opnd1), op: tok, right: String(opnd2), result: String(value) },
            },
            4,
          );
        }
      }

      pushStep(
        steps,
        'done',
        1,
        12,
        `Prefix evaluation finished: Result = ${stk[0]}.`,
        { result: stk[0] },
        {
          type: 'stack-expr',
          mode: 'expr-eval',
          tokens: buildTokenList(expr, -1, 'rtl'),
          scanDir: 'rtl',
          stackTitle: 'opndstk',
          stackSlots: makeStackSlots(stk.map(String), undefined, 'settled'),
          topIndex: 0,
          statusBanner: { text: `Result = ${stk[0]}`, role: 'settled' },
        },
        5,
      );
      return steps;
    },
  },
];
