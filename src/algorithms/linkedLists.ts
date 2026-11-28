import type {
  AlgorithmDefinition,
  GLLLevel,
  IndexLinkRow,
  LLNode,
  LLPointer,
  StepSnapshot,
} from '../types/algorithm';
import { pushStep } from './helpers';

function makeSllNodes(
  values: number[],
  addrs: string[],
  states: Record<number, LLNode['state']> = {},
  deletedId?: string,
  includeHeader = true,
  isCircular = false,
  isDoubly = false,
): LLNode[] {
  const nodes: LLNode[] = [];
  if (includeHeader) {
    const firstAddr = addrs[0] ?? (isCircular ? '500' : 'NULL');
    const lastAddr = addrs[addrs.length - 1] ?? '500';
    const fields = isDoubly
      ? [
          { key: 'prev', value: isCircular ? lastAddr : 'NULL' },
          { key: 'data', value: 'H' },
          { key: 'next', value: firstAddr },
        ]
      : [
          { key: 'data', value: 'H' },
          { key: 'next', value: firstAddr },
        ];
    nodes.push({
      id: 'H',
      posLabel: 'pos 0',
      addr: '@500',
      fields,
      state: states[-1] ?? 'pivot',
    });
  }

  values.forEach((val, idx) => {
    const nextAddr =
      idx < values.length - 1 ? addrs[idx + 1] : isCircular ? '500' : 'NULL';
    const prevAddr = idx === 0 ? (includeHeader ? '500' : 'NULL') : addrs[idx - 1];
    const id = `n-${addrs[idx]}`;
    const fields = isDoubly
      ? [
          { key: 'prev', value: prevAddr },
          { key: 'data', value: String(val) },
          { key: 'next', value: nextAddr },
        ]
      : [
          { key: 'data', value: String(val) },
          { key: 'next', value: nextAddr },
        ];
    nodes.push({
      id,
      posLabel: `pos ${idx + 1}`,
      addr: `@${addrs[idx]}`,
      fields,
      state: states[idx] ?? 'default',
      deleted: deletedId === id,
    });
  });

  return nodes;
}

export const LINKED_LIST_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'll-array-realisation',
    topic: 'linked-lists',
    name: 'Array-Realised Traversal',
    sourceRef: 'PDF 1 • §1.5 p.5–6',
    wasPlainEnglish: true,
    textCode: [
      'Let L = {Jan, Feb, ..., Dec}; stored in Data[], not in same order.',
      'Link[i] stores index of next element; last element has Link[i] = -1.',
      'Variable Head stores starting index (Head = 3 → "Jan").',
      'Traverse: start at Head, read Data[curr], and follow Link[curr].',
      'Unused cells (6, 7) are free locations; stop when Link[curr] == -1.',
    ],
    pseudocode: [],
    cppCode: [
      'void traverseArrayList(string Data[], int Link[], int Head) {',
      '  int curr = Head;',
      '  while (curr != -1) {',
      '    cout << Data[curr] << " ";',
      '    curr = Link[curr];',
      '  }',
      '}',
    ],
    presets: [{ id: 'months', label: 'Months (Jan..Jun)' }],
    buildSteps: () => {
      const table: Omit<IndexLinkRow, 'active' | 'visited'>[] = [
        { index: 0, data: 'Jun', link: -1 },
        { index: 1, data: 'Apr', link: 4 },
        { index: 2, data: 'Feb', link: 5 },
        { index: 3, data: 'Jan', link: 2 },
        { index: 4, data: 'May', link: 0 },
        { index: 5, data: 'Mar', link: 1 },
        { index: 6, data: '(free)', link: -1 },
        { index: 7, data: '(free)', link: -1 },
      ];
      const Head = 3;
      const visited = new Set<number>();
      const out: string[] = [];
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        cLine: number,
        tLine: number,
        explanation: string,
        curr: number,
      ) => {
        pushStep(
          steps,
          op,
          1,
          cLine,
          explanation,
          { Head, curr, output: out.join(' → ') || '(none)' },
          {
            type: 'multi-array',
            rows: [],
            headIndex: Head,
            indexTable: table.map((r) => ({
              ...r,
              active: r.index === curr,
              visited: visited.has(r.index) && r.index !== curr,
            })),
          },
          tLine,
        );
      };

      let curr = Head;
      emit('compare', 2, 3, `Start traversal at Head = ${Head} (Data[${Head}] = "${table[Head].data}").`, curr);

      while (curr !== -1) {
        const row = table[curr];
        out.push(row.data);
        visited.add(curr);
        emit('compare', 4, 4, `Print Data[${curr}] ("${row.data}") and read Link[${curr}] = ${row.link}.`, curr);
        curr = row.link;
        emit(
          'swap',
          5,
          4,
          curr !== -1
            ? `Advance curr = Link[${table.findIndex((r) => r.link === curr)}] = ${curr}.`
            : 'Advance curr = Link[0] = -1 (end of list sentinel).',
          curr,
        );
      }

      emit('done', 7, 5, `curr == -1 stops traversal; visited order: ${out.join(' → ')}.`, -1);
      return steps;
    },
  },
  {
    id: 'sll-create',
    topic: 'linked-lists',
    name: 'SLL Create',
    sourceRef: 'PDF 1 • §2.2 p.8',
    pseudocode: [
      'head = (struct node *) malloc(sizeof(struct node));',
      'head->next = NULL;',
      'Algorithm create(*H)',
      '{',
      '  temp = H;',
      '  repeat while user wants to add more nodes  // choice',
      '  {',
      '    allocate memory to curr;',
      '    accept curr->data;',
      '    curr->next = NULL;',
      '    temp->next = curr;   // link last node to new node',
      '    temp = curr;         // temp = temp->next',
      '    read choice;',
      '  }',
      '}',
    ],
    cppCode: [
      'void create(Node* H, int values[], int n) {',
      '  H->next = nullptr;',
      '  Node* temp = H;',
      '  for (int i = 0; i < n; i++) {',
      '    Node* curr = new Node{values[i], nullptr};',
      '    temp->next = curr;',
      '    temp = curr;',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Nodes [5, 60, 99]' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const built: number[] = [];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        5,
        3,
        'Initialize header node H with head->next = NULL and set tail pointer temp = H.',
        { temp: '@500', count: 0 },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes([], []),
              pointers: [{ name: 'temp', nodeId: 'H', role: 'neutral' }],
            },
          ],
        },
      );

      vals.forEach((v, i) => {
        built.push(v);
        const usedAddrs = addrs.slice(0, built.length);
        const newId = `n-${addrs[i]}`;
        pushStep(
          steps,
          'swap',
          11,
          6,
          `Allocate curr (${v} at @${addrs[i]}), set curr->next = NULL, and link temp->next = curr.`,
          { val: v, curr: `@${addrs[i]}`, temp: i === 0 ? '@500' : `@${addrs[i - 1]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(built, usedAddrs, { [i]: 'new' }),
                pointers: [
                  { name: 'temp', nodeId: i === 0 ? 'H' : `n-${addrs[i - 1]}`, role: 'check' },
                  { name: 'curr', nodeId: newId, role: 'swap' },
                ],
              },
            ],
          },
        );

        pushStep(
          steps,
          'settled',
          12,
          7,
          `Advance tail pointer temp = curr (@${addrs[i]}) so temp always tracks the last node.`,
          { val: v, temp: `@${addrs[i]}`, count: built.length },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(built, usedAddrs, { [i]: 'settled' }),
                pointers: [{ name: 'temp', nodeId: newId, role: 'settled' }],
              },
            ],
          },
        );
      });

      pushStep(
        steps,
        'done',
        6,
        9,
        'Choice ends: SLL creation complete: H → 5 → 60 → 99 → NULL.',
        { count: built.length, status: 'created' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(built, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }),
              pointers: [{ name: 'temp', nodeId: `n-${addrs[2]}`, role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'sll-display',
    topic: 'linked-lists',
    name: 'SLL Display',
    sourceRef: 'PDF 1 • §2.3 p.8',
    pseudocode: [
      'Algorithm display(*H)',
      '{',
      '  if (H->next == NULL)',
      '    print "list is empty";',
      '  else',
      '  {',
      '    curr = H->next;',
      '    while (curr != NULL)',
      '    {',
      '      print curr->data;',
      '      curr = curr->next;',
      '    }',
      '  }',
      '}',
    ],
    cppCode: [
      'void display(Node* H) {',
      '  if (H->next == nullptr)',
      '    cout << "list is empty";',
      '  else {',
      '    Node* curr = H->next;',
      '    while (curr != nullptr) {',
      '      cout << curr->data << " ";',
      '      curr = curr->next;',
      '    }',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: 'H → 5 → 60 → 99' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const printed: number[] = [];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        7,
        5,
        'H->next != NULL, so enter else branch and set curr = H->next (@1000).',
        { curr: '@1000', printed: '(none)' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs, { 0: 'compare' }),
              pointers: [{ name: 'curr', nodeId: 'n-1000', role: 'check' }],
            },
          ],
        },
      );

      vals.forEach((v, i) => {
        printed.push(v);
        const states: Record<number, LLNode['state']> = {};
        for (let k = 0; k < i; k++) states[k] = 'settled';
        states[i] = 'compare';
        pushStep(
          steps,
          'compare',
          10,
          7,
          `while (curr != NULL): print curr->data = ${v} and advance curr = curr->next.`,
          { curr: `@${addrs[i]}`, 'curr->data': v, printed: printed.join(', ') },
          {
            type: 'linked-list',
            summaryText: `Output: ${printed.join(' → ')}`,
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(vals, addrs, states),
                pointers: [{ name: 'curr', nodeId: `n-${addrs[i]}`, role: 'check' }],
              },
            ],
          },
        );
      });

      pushStep(
        steps,
        'done',
        8,
        6,
        'curr reached NULL: display traversal complete.',
        { curr: 'NULL', printed: printed.join(', ') },
        {
          type: 'linked-list',
          summaryText: `Output: ${printed.join(' → ')}`,
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }),
              pointers: [{ name: 'curr', nodeId: null, role: 'neutral' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'sll-length',
    topic: 'linked-lists',
    name: 'SLL Length',
    sourceRef: 'PDF 1 • §2.3 p.8–9',
    pseudocode: [
      'Algorithm len(*H)',
      '{',
      '  i = 0;',
      '  curr = H->next;',
      '  while (curr != NULL)',
      '  {',
      '    i++;',
      '    curr = curr->next;',
      '  }',
      '  return i;',
      '}',
    ],
    cppCode: [
      'int len(Node* H) {',
      '  int i = 0;',
      '  Node* curr = H->next;',
      '  while (curr != nullptr) {',
      '    i++;',
      '    curr = curr->next;',
      '  }',
      '  return i;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'H → 5 → 60 → 99' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        4,
        3,
        'Initialize counter i = 0 and set curr = H->next (@1000).',
        { i: 0, curr: '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs),
              pointers: [{ name: 'curr', nodeId: 'n-1000', role: 'check' }],
            },
          ],
        },
      );

      for (let idx = 0; idx < vals.length; idx++) {
        const states: Record<number, LLNode['state']> = {};
        for (let k = 0; k <= idx; k++) states[k] = k === idx ? 'compare' : 'settled';
        pushStep(
          steps,
          'compare',
          7,
          5,
          `while (curr != NULL): count node ${vals[idx]} (@${addrs[idx]}), set i = ${idx + 1}, and move curr = curr->next.`,
          { i: idx + 1, curr: `@${addrs[idx]}`, data: vals[idx] },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(vals, addrs, states),
                pointers: [{ name: 'curr', nodeId: `n-${addrs[idx]}`, role: 'check' }],
              },
            ],
          },
        );
      }

      pushStep(
        steps,
        'done',
        10,
        8,
        'curr == NULL: loop terminates and returns length i = 3.',
        { i: 3, curr: 'NULL', length: 3 },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }),
              pointers: [{ name: 'curr', nodeId: null, role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'sll-insert-pos',
    topic: 'linked-lists',
    name: 'SLL Insert at Pos',
    sourceRef: 'PDF 1 • §2.4 p.9–10',
    pseudocode: [
      'Algorithm Insertbypos(*H)',
      '{',
      '  i = 1; curr = H;',
      '  allocate memory for nnode;',
      '  read nnode->data and pos;',
      '  k = len(H);',
      '  if (pos > k+1)',
      '    print "Data can\'t be inserted";',
      '  else',
      '  {',
      '    while (curr != NULL && i < pos)',
      '    { i++; curr = curr->next; }',
      '    nnode->next = curr->next;   // step 3',
      '    curr->next = nnode;         // step 4',
      '  }',
      '}',
    ],
    cppCode: [
      'void Insertbypos(Node* H, int data, int pos) {',
      '  int i = 1, k = len(H);',
      '  Node* curr = H;',
      '  if (pos > k + 1) { cout << "Cannot insert"; return; }',
      '  Node* nnode = new Node{data, nullptr};',
      '  while (curr != nullptr && i < pos) {',
      '    i++; curr = curr->next;',
      '  }',
      '  nnode->next = curr->next;',
      '  curr->next = nnode;',
      '}',
    ],
    presets: [
      { id: 'pos3', label: 'Insert 30 at pos 3 (p.10)' },
      { id: 'pos1', label: 'Insert 5 at pos 1' },
      { id: 'pos6', label: 'Invalid pos 6' },
    ],
    buildSteps: (presetId) => {
      const pos = presetId === 'pos1' ? 1 : presetId === 'pos6' ? 6 : 3;
      const newVal = presetId === 'pos1' ? 5 : 30;
      const vals = [10, 20, 40];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        6,
        2,
        `Set i = 1, curr = H, allocate nnode (${newVal}), and compute k = len(H) = 3 for pos = ${pos}.`,
        { i: 1, k: 3, pos, newData: newVal },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs),
              pointers: [{ name: 'curr', nodeId: 'H', role: 'check' }],
            },
          ],
        },
      );

      if (pos > vals.length + 1) {
        pushStep(
          steps,
          'done',
          8,
          4,
          `pos (${pos}) > k + 1 (${vals.length + 1}): print "Data can't be inserted" and exit.`,
          { k: 3, pos, status: 'error' },
          {
            type: 'linked-list',
            summaryText: "Data can't be inserted (pos > k + 1)",
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(vals, addrs),
                pointers: [{ name: 'curr', nodeId: 'H', role: 'swap' }],
              },
            ],
          },
        );
        return steps;
      }

      pushStep(
        steps,
        'compare',
        11,
        5,
        `pos <= k + 1 (${vals.length + 1}): enter else branch and prepare loop while (curr != NULL && i < pos).`,
        { i: 1, k: 3, pos, nnode: `${newVal} (@2500)` },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(vals, addrs),
              pointers: [{ name: 'curr', nodeId: 'H', role: 'check' }],
            },
          ],
        },
      );

      let i = 1;
      let currIdx = -1;
      while (i < pos) {
        i += 1;
        currIdx += 1;
        pushStep(
          steps,
          'compare',
          12,
          7,
          `while (curr != NULL && i < pos): i = ${i}, advance curr = curr->next to ${vals[currIdx]} (@${addrs[currIdx]}).`,
          { i, pos, curr: `@${addrs[currIdx]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll',
                title: 'Singly Linked List',
                nodes: makeSllNodes(vals, addrs, { [currIdx]: 'compare' }),
                pointers: [{ name: 'curr', nodeId: `n-${addrs[currIdx]}`, role: 'check' }],
              },
            ],
          },
        );
      }

      const insertAt = currIdx + 1;
      const newVals = [...vals.slice(0, insertAt), newVal, ...vals.slice(insertAt)];
      const newAddrs = [...addrs.slice(0, insertAt), '2500', ...addrs.slice(insertAt)];

      pushStep(
        steps,
        'swap',
        13,
        9,
        `Loop exits at i == ${pos}: set nnode->next = curr->next first so remaining nodes are preserved.`,
        { i, pos, nnode: `${newVal} (@2500)`, curr: currIdx < 0 ? '@500' : `@${addrs[currIdx]}` },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(newVals, newAddrs, { [insertAt]: 'new' }),
              pointers: [
                { name: 'curr', nodeId: currIdx < 0 ? 'H' : `n-${addrs[currIdx]}`, role: 'check' },
                { name: 'nnode', nodeId: 'n-2500', role: 'swap' },
              ],
            },
          ],
        },
      );

      pushStep(
        steps,
        'done',
        14,
        10,
        `Set curr->next = nnode; node ${newVal} is inserted cleanly at position ${pos}.`,
        { pos, inserted: newVal, newLength: newVals.length },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Singly Linked List',
              nodes: makeSllNodes(newVals, newAddrs, { [insertAt]: 'settled' }),
              pointers: [{ name: 'nnode', nodeId: 'n-2500', role: 'settled' }],
            },
          ],
        },
      );

      return steps;
    },
  },
  {
    id: 'sll-delete-pos',
    topic: 'linked-lists',
    name: 'SLL Delete at Pos',
    sourceRef: 'PDF 1 • §2.5 p.10–11 & Image 2',
    pseudocode: [
      'Algorithm delpos(*H)',
      '{',
      '  prev = H; ctr = 1; curr = H->next;',
      '  read pos;',
      '  k = len(H);',
      '  if (k < pos)',
      '    print "Data can\'t be deleted";',
      '  else',
      '  {',
      '    while (ctr < pos && curr != NULL)',
      '    { ctr++; prev = curr; curr = curr->next; }',
      '    temp = curr;',
      '    prev->next = curr->next;   // bypass',
      '    curr->next = NULL;',
      '    free(temp);                // release memory',
      '  }',
      '}',
    ],
    cppCode: [
      'void delpos(Node* H, int pos) {',
      '  Node *prev = H, *curr = H->next;',
      '  int ctr = 1, k = len(H);',
      '  if (k < pos) { cout << "Data can\'t be deleted"; return; }',
      '  while (ctr < pos && curr != nullptr) {',
      '    ctr++; prev = curr; curr = curr->next;',
      '  }',
      '  Node* temp = curr;',
      '  prev->next = curr->next;',
      '  curr->next = nullptr;',
      '  delete temp;',
      '}',
    ],
    presets: [
      { id: '1', label: 'pos: 1' },
      { id: '2', label: 'pos: 2' },
      { id: '3', label: 'pos: 3' },
      { id: '4', label: 'pos: 4' },
      { id: '5', label: 'pos: 5 (error)' },
    ],
    buildSteps: (presetId) => {
      const pos = Number(presetId) || 3;
      const vals = [10, 20, 30, 40];
      const addrs = ['1000', '2000', '3000', '4000'];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        3,
        2,
        'Initialize prev = H (@500), ctr = 1, curr = H->next (@1000), and k = len(H) = 4.',
        { pos, ctr: 1, k: 4, prev: '@500', curr: '@1000', temp: '-' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'SLL (k = 4 nodes)',
              nodes: makeSllNodes(vals, addrs, { 0: 'compare' }),
              pointers: [
                { name: 'prev', nodeId: 'H', role: 'neutral' },
                { name: 'curr', nodeId: 'n-1000', role: 'check' },
              ],
            },
          ],
        },
      );

      if (pos > vals.length) {
        pushStep(
          steps,
          'done',
          7,
          4,
          `k (4) < pos (${pos}): position does not exist, print "Data can't be deleted".`,
          { pos, ctr: 1, k: 4, status: 'error' },
          {
            type: 'linked-list',
            summaryText: "k < pos: Data can't be deleted",
            chains: [
              {
                id: 'sll',
                title: 'SLL (k = 4 nodes)',
                nodes: makeSllNodes(vals, addrs),
                pointers: [
                  { name: 'prev', nodeId: 'H', role: 'neutral' },
                  { name: 'curr', nodeId: 'n-1000', role: 'swap' },
                ],
              },
            ],
          },
        );
        return steps;
      }

      let ctr = 1;
      while (ctr < pos) {
        ctr += 1;
        const prevIdx = ctr - 2;
        const currIdx = ctr - 1;
        pushStep(
          steps,
          'compare',
          11,
          6,
          `while (ctr < pos): increment ctr to ${ctr}, move prev and curr forward.`,
          { pos, ctr, k: 4, prev: prevIdx < 0 ? '@500' : `@${addrs[prevIdx]}`, curr: `@${addrs[currIdx]}`, temp: '-' },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll',
                title: 'SLL (k = 4 nodes)',
                nodes: makeSllNodes(vals, addrs, { [currIdx]: 'compare' }),
                pointers: [
                  { name: 'prev', nodeId: prevIdx < 0 ? 'H' : `n-${addrs[prevIdx]}`, role: 'neutral' },
                  { name: 'curr', nodeId: `n-${addrs[currIdx]}`, role: 'check' },
                ],
              },
            ],
          },
        );
      }

      const delIdx = pos - 1;
      const prevNodeId = delIdx === 0 ? 'H' : `n-${addrs[delIdx - 1]}`;
      const currNodeId = `n-${addrs[delIdx]}`;

      pushStep(
        steps,
        'swap',
        13,
        9,
        `Loop stops at ctr == pos: save temp = curr (@${addrs[delIdx]}) and bypass with prev->next = curr->next.`,
        { pos, ctr, prev: delIdx === 0 ? '@500' : `@${addrs[delIdx - 1]}`, curr: `@${addrs[delIdx]}`, temp: `@${addrs[delIdx]}` },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'Bypassing deleted node',
              nodes: makeSllNodes(vals, addrs, { [delIdx]: 'freed' }, currNodeId),
              pointers: [
                { name: 'prev', nodeId: prevNodeId, role: 'neutral' },
                { name: 'temp', nodeId: currNodeId, role: 'swap' },
              ],
              bypasses: [
                {
                  fromNodeId: prevNodeId,
                  toNodeId: delIdx + 1 < addrs.length ? `n-${addrs[delIdx + 1]}` : null,
                  label: `${delIdx === 0 ? 'H' : vals[delIdx - 1]} → ${delIdx + 1 < vals.length ? vals[delIdx + 1] : 'NULL'}`,
                  role: 'check',
                },
              ],
            },
          ],
        },
      );

      const remVals = vals.filter((_, i) => i !== delIdx);
      const remAddrs = addrs.filter((_, i) => i !== delIdx);
      pushStep(
        steps,
        'done',
        15,
        11,
        `Clear curr->next = NULL and free(temp) (${vals[delIdx]} at @${addrs[delIdx]}); ${remVals.length} nodes remain.`,
        { pos, freed: vals[delIdx], remaining: remVals.length },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'sll',
              title: 'SLL after deletion',
              nodes: makeSllNodes(remVals, remAddrs, Object.fromEntries(remVals.map((_, i) => [i, 'settled']))),
              pointers: [{ name: 'prev', nodeId: prevNodeId, role: 'settled' }],
            },
          ],
        },
      );

      return steps;
    },
  },
  {
    id: 'sll-reverse',
    topic: 'linked-lists',
    name: 'SLL Reverse',
    sourceRef: 'PDF 1 • §2.6 p.11–12',
    pseudocode: [
      'Algorithm reverse(*H)',
      '{',
      '  prev = NULL;',
      '  curr = head->next;',
      '  while (curr != NULL)',
      '  {',
      '    future = curr->next;   // save the rest of list',
      '    curr->next = prev;     // reverse the link',
      '    prev = curr;           // move prev forward',
      '    curr = future;         // move curr forward',
      '  }',
      '  head->next = prev;       // prev is the new first node',
      '}',
    ],
    cppCode: [
      'void reverse(Node* H) {',
      '  Node *prev = nullptr, *curr = H->next, *future;',
      '  while (curr != nullptr) {',
      '    future = curr->next;',
      '    curr->next = prev;',
      '    prev = curr;',
      '    curr = future;',
      '  }',
      '  H->next = prev;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'H → 10 → 20 → 30' }],
    buildSteps: () => {
      const vals = [10, 20, 30];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];

      const buildReversedSnapshot = (
        reversedCount: number,
        activeCurr: number | null,
        futureIdx: number | null,
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        finalLinked = false,
      ) => {
        const revVals = vals.slice(0, reversedCount).reverse();
        const revAddrs = addrs.slice(0, reversedCount).reverse();
        const remVals = vals.slice(reversedCount);
        const remAddrs = addrs.slice(reversedCount);

        const chains = [];
        if (finalLinked) {
          chains.push({
            id: 'rev-full',
            title: 'Reversed List',
            nodes: makeSllNodes(revVals, revAddrs, { 0: 'settled', 1: 'settled', 2: 'settled' }),
            pointers: [{ name: 'prev', nodeId: `n-${revAddrs[0]}`, role: 'settled' as const }],
          });
        } else {
          chains.push({
            id: 'rev-part',
            title: 'Reversed prefix (prev)',
            nodes: makeSllNodes(revVals, revAddrs, Object.fromEntries(revVals.map((_, i) => [i, 'settled'])), undefined, false),
            pointers: revAddrs.length > 0 ? [{ name: 'prev', nodeId: `n-${revAddrs[0]}`, role: 'settled' as const }] : [{ name: 'prev', nodeId: null, role: 'neutral' as const }],
          });
          chains.push({
            id: 'rem-part',
            title: 'Remaining suffix (curr → future)',
            nodes: makeSllNodes(remVals, remAddrs, activeCurr !== null ? { 0: 'swap' } : {}, undefined, false),
            pointers: [
              ...(activeCurr !== null ? [{ name: 'curr', nodeId: `n-${addrs[activeCurr]}`, role: 'swap' as const }] : [{ name: 'curr', nodeId: null, role: 'neutral' as const }]),
              ...(futureIdx !== null && futureIdx < addrs.length ? [{ name: 'future', nodeId: `n-${addrs[futureIdx]}`, role: 'check' as const }] : []),
            ],
          });
        }

        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            prev: reversedCount === 0 ? 'NULL' : `@${addrs[reversedCount - 1]}`,
            curr: activeCurr === null ? 'NULL' : `@${addrs[activeCurr]}`,
            future: futureIdx === null || futureIdx >= addrs.length ? 'NULL' : `@${addrs[futureIdx]}`,
          },
          { type: 'linked-list', chains },
        );
      };

      buildReversedSnapshot(0, 0, 1, 'compare', 4, 2, 'Initialize prev = NULL and curr = head->next (node 10).');
      for (let idx = 0; idx < vals.length; idx++) {
        buildReversedSnapshot(
          idx,
          idx,
          idx + 1,
          'compare',
          7,
          4,
          `while (curr != NULL): save future = curr->next (${idx + 1 < vals.length ? vals[idx + 1] : 'NULL'}) before breaking link.`,
        );
        buildReversedSnapshot(
          idx + 1,
          idx + 1 < vals.length ? idx + 1 : null,
          idx + 2 < vals.length ? idx + 2 : null,
          'swap',
          8,
          5,
          `Reverse ${vals[idx]}->next to prev, then advance prev = curr and curr = future.`,
        );
      }
      buildReversedSnapshot(3, null, null, 'done', 12, 9, 'curr == NULL stops loop: set head->next = prev (30) to complete reversal.', true);
      return steps;
    },
  },
  {
    id: 'sll-sort',
    topic: 'linked-lists',
    name: 'SLL Bubble Sort',
    sourceRef: 'PDF 1 • §2.7 p.12–13',
    pseudocode: [
      'Algorithm sort(*H)',
      '{',
      '  len = len(H);',
      '  for i = 1 to len-1',
      '  {',
      '    prev = H; curr = H->next;',
      '    for j = 1 to len-i',
      '    {',
      '      temp = curr->next;',
      '      if (curr->data > temp->data)',
      '      { prev->next = temp;',
      '        curr->next = temp->next;',
      '        temp->next = curr;',
      '        prev = temp; }',
      '      else',
      '      { prev = curr;',
      '        curr = curr->next; }',
      '    }',
      '  }',
      '}',
    ],
    cppCode: [
      'void sort(Node* H) {',
      '  int n = len(H);',
      '  for (int i = 1; i < n; i++) {',
      '    Node *prev = H, *curr = H->next;',
      '    for (int j = 1; j <= n - i; j++) {',
      '      Node* temp = curr->next;',
      '      if (curr->data > temp->data) {',
      '        prev->next = temp; curr->next = temp->next;',
      '        temp->next = curr; prev = temp;',
      '      } else {',
      '        prev = curr; curr = curr->next;',
      '      }',
      '    }',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: 'H → 30 → 10 → 20' }],
    buildSteps: () => {
      const nodes = [
        { val: 30, addr: '1000' },
        { val: 10, addr: '2000' },
        { val: 20, addr: '3000' },
      ];
      const n = nodes.length;
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        prevIdx: number,
        currIdx: number,
        tempIdx?: number,
        pass?: number,
        settledFrom = n,
      ) => {
        const states: Record<number, LLNode['state']> = {};
        for (let k = settledFrom; k < n; k++) states[k] = 'settled';
        if (settledFrom > 0) {
          states[currIdx] = op === 'swap' ? 'swap' : 'compare';
          if (tempIdx !== undefined) states[tempIdx] = op === 'swap' ? 'swap' : 'compare';
        }
        const prevId = prevIdx < 0 ? 'H' : `n-${nodes[prevIdx].addr}`;
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            pass: pass ?? '-',
            prev: prevIdx < 0 ? '@500' : `@${nodes[prevIdx].addr}`,
            curr: `${nodes[currIdx].val}`,
            temp: tempIdx !== undefined ? `${nodes[tempIdx].val}` : '-',
          },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'sll-sort',
                title: 'Pointer Bubble Sort',
                nodes: makeSllNodes(
                  nodes.map((x) => x.val),
                  nodes.map((x) => x.addr),
                  states,
                ),
                pointers: [
                  { name: 'prev', nodeId: prevId, role: 'neutral' },
                  { name: 'curr', nodeId: `n-${nodes[currIdx].addr}`, role: op === 'swap' ? 'swap' : 'check' },
                  ...(tempIdx !== undefined
                    ? [{ name: 'temp', nodeId: `n-${nodes[tempIdx].addr}`, role: (op === 'swap' ? 'swap' : 'check') as 'swap' | 'check' }]
                    : []),
                ],
              },
            ],
          },
        );
      };

      emit('compare', 3, 2, `Compute list length len = len(H) = ${n} before sorting.`, -1, 0);

      for (let i = 1; i <= n - 1; i++) {
        let prevIdx = -1;
        let currIdx = 0;
        const settledFrom = n - i + 1;
        emit(
          'compare',
          6,
          4,
          `Pass ${i}: initialize prev = H (@500) and curr = H->next (${nodes[currIdx].val}).`,
          prevIdx,
          currIdx,
          undefined,
          i,
          settledFrom,
        );

        for (let j = 1; j <= n - i; j++) {
          const tempIdx = currIdx + 1;
          emit(
            'compare',
            10,
            7,
            `Inner step j = ${j}: set temp = curr->next (${nodes[tempIdx].val}) and compare ${nodes[currIdx].val} > ${nodes[tempIdx].val}.`,
            prevIdx,
            currIdx,
            tempIdx,
            i,
            settledFrom,
          );
          if (nodes[currIdx].val > nodes[tempIdx].val) {
            [nodes[currIdx], nodes[tempIdx]] = [nodes[tempIdx], nodes[currIdx]];
            prevIdx = currIdx;
            currIdx = tempIdx;
            emit(
              'swap',
              11,
              8,
              `Relink prev→${nodes[prevIdx].val}→${nodes[currIdx].val} and update prev = temp (nodes swapped via links).`,
              prevIdx,
              currIdx,
              undefined,
              i,
              settledFrom,
            );
          } else {
            prevIdx = currIdx;
            currIdx = tempIdx;
            emit(
              'settled',
              16,
              11,
              `Already in order; else branch advances prev = curr (@${nodes[prevIdx].addr}) and curr = curr->next (${nodes[currIdx].val}).`,
              prevIdx,
              currIdx,
              undefined,
              i,
              settledFrom,
            );
          }
        }
      }

      emit('done', 4, 15, 'Outer loop complete: H → 10 → 20 → 30 → NULL.', -1, 0, undefined, n - 1, 0);
      return steps;
    },
  },
  {
    id: 'sll-merge',
    topic: 'linked-lists',
    name: 'Merge Two Sorted SLLs',
    sourceRef: 'PDF 1 • §2.8 p.13–14',
    pseudocode: [
      'Algorithm merge(*H1, *H2)',
      '{',
      '  curr1 = H1->next; curr2 = H2->next;',
      '  if (curr1->data < curr2->data) { temp = H1; flag = 1; }',
      '  else { temp = H2; flag = 0; }',
      '  while (curr1 != NULL && curr2 != NULL)',
      '  {',
      '    if (curr1->data < curr2->data)',
      '    { temp->next = curr1; temp = curr1; curr1 = curr1->next; }',
      '    else',
      '    { temp->next = curr2; temp = curr2; curr2 = curr2->next; }',
      '  }',
      '  if (curr1 == NULL) temp->next = curr2;',
      '  if (curr2 == NULL) temp->next = curr1;',
      '  if (flag == 1) display(H1); else display(H2);',
      '}',
    ],
    cppCode: [
      'Node* merge(Node* H1, Node* H2) {',
      '  Node *curr1 = H1->next, *curr2 = H2->next, *temp;',
      '  int flag = (curr1->data < curr2->data) ? 1 : 0;',
      '  temp = (flag == 1) ? H1 : H2;',
      '  while (curr1 != nullptr && curr2 != nullptr) {',
      '    if (curr1->data < curr2->data) {',
      '      temp->next = curr1; temp = curr1; curr1 = curr1->next;',
      '    } else {',
      '      temp->next = curr2; temp = curr2; curr2 = curr2->next;',
      '    }',
      '  }',
      '  if (curr1 == nullptr) temp->next = curr2;',
      '  else temp->next = curr1;',
      '  return (flag == 1) ? H1 : H2;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'L1:[10,30,50] + L2:[20,40]' }],
    buildSteps: () => {
      const l1 = [10, 30, 50];
      const a1 = ['1100', '1200', '1300'];
      const l2 = [20, 40];
      const a2 = ['2100', '2200'];
      const flag = l1[0] < l2[0] ? 1 : 0;
      const merged: { v: number; a: string }[] = [];
      const steps: StepSnapshot[] = [];

      let i1 = 0;
      let i2 = 0;
      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
      ) => {
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            curr1: i1 < l1.length ? l1[i1] : 'NULL',
            curr2: i2 < l2.length ? l2[i2] : 'NULL',
            flag,
            mergedCount: merged.length,
          },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'l1',
                title: 'L1 (H1)',
                nodes: makeSllNodes(l1, a1, i1 < l1.length ? { [i1]: 'compare' } : {}),
                pointers: [{ name: 'curr1', nodeId: i1 < l1.length ? `n-${a1[i1]}` : null, role: 'check' }],
              },
              {
                id: 'l2',
                title: 'L2 (H2)',
                nodes: makeSllNodes(l2, a2, i2 < l2.length ? { [i2]: 'compare' } : {}),
                pointers: [{ name: 'curr2', nodeId: i2 < l2.length ? `n-${a2[i2]}` : null, role: 'swap' }],
              },
              {
                id: 'm',
                title: `Merged (${flag === 1 ? 'H1' : 'H2'}, flag=${flag})`,
                nodes: makeSllNodes(
                  merged.map((m) => m.v),
                  merged.map((m) => m.a),
                  Object.fromEntries(merged.map((_, idx) => [idx, 'settled'])),
                ),
                pointers:
                  merged.length > 0
                    ? [{ name: 'temp', nodeId: `n-${merged[merged.length - 1].a}`, role: 'settled' }]
                    : [{ name: 'temp', nodeId: 'H', role: 'settled' }],
              },
            ],
          },
        );
      };

      emit('compare', 3, 2, `Set curr1 = H1->next (${l1[0]}) and curr2 = H2->next (${l2[0]}).`);
      emit(
        'compare',
        flag === 1 ? 4 : 5,
        3,
        `Compare first data nodes: ${l1[0]} < ${l2[0]}, so choose H1 as merged header (flag = 1).`,
      );
      while (i1 < l1.length && i2 < l2.length) {
        emit('compare', 8, 6, `while both non-NULL: compare curr1 (${l1[i1]}) < curr2 (${l2[i2]}).`);
        if (l1[i1] < l2[i2]) {
          merged.push({ v: l1[i1], a: a1[i1] });
          i1 += 1;
          emit('swap', 9, 7, `Attach smaller node ${merged[merged.length - 1].v} from L1 and advance curr1.`);
        } else {
          merged.push({ v: l2[i2], a: a2[i2] });
          i2 += 1;
          emit('swap', 11, 9, `Else branch: attach ${merged[merged.length - 1].v} from L2 and advance curr2.`);
        }
      }
      if (i1 === l1.length && i2 < l2.length) {
        const rem = l2.slice(i2).join(' → ');
        while (i2 < l2.length) {
          merged.push({ v: l2[i2], a: a2[i2] });
          i2 += 1;
        }
        emit('swap', 13, 12, `curr1 reached NULL: attach remaining L2 tail (${rem}) via temp->next = curr2.`);
      } else if (i2 === l2.length && i1 < l1.length) {
        const rem = l1.slice(i1).join(' → ');
        while (i1 < l1.length) {
          merged.push({ v: l1[i1], a: a1[i1] });
          i1 += 1;
        }
        emit('swap', 14, 13, `curr2 reached NULL: attach remaining L1 tail (${rem}) via temp->next = curr1.`);
      }
      emit('done', 15, 14, `Display merged list starting from ${flag === 1 ? 'H1' : 'H2'}: ${merged.map((m) => m.v).join(' → ')}.`);
      return steps;
    },
  },
  {
    id: 'dll-create',
    topic: 'linked-lists',
    name: 'DLL Create',
    sourceRef: 'PDF 1 • §3.1 p.15',
    pseudocode: [
      'Algorithm Create(*H)',
      '{',
      '  temp = H;',
      '  repeat while choice == \'y\'',
      '  {',
      '    allocate memory for new node in curr;',
      '    temp->next = curr;',
      '    curr->prev = temp;',
      '    curr->next = NULL;',
      '    temp = curr;',
      '    read choice;',
      '  }',
      '}',
    ],
    cppCode: [
      'void CreateDLL(DNode* H, int values[], int n) {',
      '  H->prev = H->next = nullptr;',
      '  DNode* temp = H;',
      '  for (int i = 0; i < n; i++) {',
      '    DNode* curr = new DNode{nullptr, values[i], nullptr};',
      '    temp->next = curr;',
      '    curr->prev = temp;',
      '    temp = curr;',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Nodes [5, 60, 99]' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const built: number[] = [];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        3,
        3,
        'Initialize header H with prev = NULL, next = NULL, and temp = H.',
        { temp: '@500' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'Doubly Linked List',
              isDoubly: true,
              nodes: makeSllNodes([], [], {}, undefined, true, false, true),
              pointers: [{ name: 'temp', nodeId: 'H', role: 'neutral' }],
            },
          ],
        },
      );

      vals.forEach((v, i) => {
        built.push(v);
        const usedAddrs = addrs.slice(0, built.length);
        pushStep(
          steps,
          'swap',
          7,
          6,
          `Allocate curr (${v} at @${addrs[i]}) and wire forward & backward links: temp->next = curr and curr->prev = temp.`,
          { val: v, curr: `@${addrs[i]}`, temp: i === 0 ? '@500' : `@${addrs[i - 1]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'dll',
                title: 'Doubly Linked List',
                isDoubly: true,
                nodes: makeSllNodes(built, usedAddrs, { [i]: 'new' }, undefined, true, false, true),
                pointers: [
                  { name: 'temp', nodeId: i === 0 ? 'H' : `n-${addrs[i - 1]}`, role: 'check' },
                  { name: 'curr', nodeId: `n-${addrs[i]}`, role: 'swap' },
                ],
              },
            ],
          },
        );
        pushStep(
          steps,
          'settled',
          10,
          8,
          `Set curr->next = NULL and advance tail pointer temp = curr (@${addrs[i]}).`,
          { val: v, temp: `@${addrs[i]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'dll',
                title: 'Doubly Linked List',
                isDoubly: true,
                nodes: makeSllNodes(built, usedAddrs, { [i]: 'settled' }, undefined, true, false, true),
                pointers: [{ name: 'temp', nodeId: `n-${addrs[i]}`, role: 'settled' }],
              },
            ],
          },
        );
      });

      pushStep(
        steps,
        'done',
        4,
        10,
        'Choice ends: Doubly Linked List built with bidirectional prev & next links.',
        { count: 3, status: 'done' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'Doubly Linked List',
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }, undefined, true, false, true),
              pointers: [{ name: 'temp', nodeId: 'n-3000', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'dll-insert',
    topic: 'linked-lists',
    name: 'DLL Insert',
    sourceRef: 'PDF 1 • §3.2 p.16–17',
    pseudocode: [
      'newNode = allocate newNode(x);',
      'newNode->prev = current;',
      'newNode->next = current->next;',
      'newNode->prev->next = newNode;',
      'newNode->next->prev = newNode;',
      'current = newNode;',
    ],
    cppCode: [
      'void insertDLL(DNode* &current, int x) {',
      '  DNode* newNode = new DNode{nullptr, x, nullptr};',
      '  newNode->prev = current;',
      '  newNode->next = current->next;',
      '  newNode->prev->next = newNode;',
      '  newNode->next->prev = newNode;',
      '  current = newNode;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Insert 80 after 60 (p.17)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];
      const before = makeSllNodes([5, 60, 99], ['1000', '2000', '3000'], { 1: 'compare' }, undefined, true, false, true);

      pushStep(
        steps,
        'compare',
        1,
        2,
        'Allocate newNode (80 at @2500); current points at node 60 (@2000).',
        { current: '@2000 (60)', newNode: '@2500 (80)' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'DLL before inserting 80',
              isDoubly: true,
              nodes: before,
              pointers: [{ name: 'current', nodeId: 'n-2000', role: 'check' }],
            },
          ],
        },
      );

      const after = makeSllNodes([5, 60, 80, 99], ['1000', '2000', '2500', '3000'], { 2: 'new' }, undefined, true, false, true);

      pushStep(
        steps,
        'swap',
        2,
        3,
        'Set newNode->prev = current (60) and newNode->next = current->next (99) first.',
        { '80->prev': '@2000', '80->next': '@3000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'Step 1–2: wire newNode links first',
              isDoubly: true,
              nodes: after,
              pointers: [
                { name: 'current', nodeId: 'n-2000', role: 'check' },
                { name: 'newNode', nodeId: 'n-2500', role: 'swap' },
              ],
            },
          ],
        },
      );

      pushStep(
        steps,
        'swap',
        4,
        5,
        'Update neighbour links: newNode->prev->next = newNode (60->next = 80) and newNode->next->prev = newNode (99->prev = 80).',
        { '60->next': '@2500', '99->prev': '@2500' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'Step 3–4: update neighbours',
              isDoubly: true,
              nodes: makeSllNodes([5, 60, 80, 99], ['1000', '2000', '2500', '3000'], { 1: 'swap', 2: 'settled', 3: 'swap' }, undefined, true, false, true),
              pointers: [{ name: 'newNode', nodeId: 'n-2500', role: 'settled' }],
            },
          ],
        },
      );

      pushStep(
        steps,
        'done',
        6,
        7,
        'Move current = newNode: H ⇄ 5 ⇄ 60 ⇄ 80 ⇄ 99.',
        { current: '@2500 (80)', status: 'inserted' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'DLL after insertion',
              isDoubly: true,
              nodes: makeSllNodes([5, 60, 80, 99], ['1000', '2000', '2500', '3000'], { 0: 'settled', 1: 'settled', 2: 'settled', 3: 'settled' }, undefined, true, false, true),
              pointers: [{ name: 'current', nodeId: 'n-2500', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'dll-delete',
    topic: 'linked-lists',
    name: 'DLL Delete',
    sourceRef: 'PDF 1 • §3.2 p.16',
    pseudocode: [
      'oldNode = current;',
      'oldNode->prev->next = oldNode->next;',
      'oldNode->next->prev = oldNode->prev;',
      'delete oldNode;',
      'current = head;',
    ],
    cppCode: [
      'void deleteDLL(DNode* head, DNode* &current) {',
      '  DNode* oldNode = current;',
      '  oldNode->prev->next = oldNode->next;',
      '  oldNode->next->prev = oldNode->prev;',
      '  delete oldNode;',
      '  current = head;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Delete 60 (Fig 3.4)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];
      pushStep(
        steps,
        'compare',
        1,
        2,
        'Save oldNode = current (node 60 at @2000); DLL knows its predecessor directly.',
        { oldNode: '@2000 (60)', prev: '@1000', next: '@3000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'DLL before deleting 60',
              isDoubly: true,
              nodes: makeSllNodes([5, 60, 99], ['1000', '2000', '3000'], { 1: 'compare' }, undefined, true, false, true),
              pointers: [{ name: 'oldNode', nodeId: 'n-2000', role: 'check' }],
            },
          ],
        },
      );

      pushStep(
        steps,
        'swap',
        2,
        3,
        'Bypass oldNode: oldNode->prev->next = oldNode->next (5->next = 99) and oldNode->next->prev = oldNode->prev (99->prev = 5).',
        { '5->next': '@3000', '99->prev': '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'Bypassing 60',
              isDoubly: true,
              nodes: makeSllNodes([5, 60, 99], ['1000', '2000', '3000'], { 1: 'freed' }, 'n-2000', true, false, true),
              pointers: [{ name: 'oldNode', nodeId: 'n-2000', role: 'swap' }],
              bypasses: [{ fromNodeId: 'n-1000', toNodeId: 'n-3000', label: '5 ⇄ 99', role: 'swap' }],
            },
          ],
        },
      );

      pushStep(
        steps,
        'done',
        4,
        5,
        'delete oldNode releases node 60 and resets current = head.',
        { current: '@500 (H)', freed: '60' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dll',
              title: 'DLL after deletion',
              isDoubly: true,
              nodes: makeSllNodes([5, 99], ['1000', '3000'], { 0: 'settled', 1: 'settled' }, undefined, true, false, true),
              pointers: [{ name: 'current', nodeId: 'H', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'cll-create-display',
    topic: 'linked-lists',
    name: 'CLL Create & Display',
    sourceRef: 'PDF 1 • §3.4 p.18',
    pseudocode: [
      'head = (struct node *) malloc(sizeof(struct node));',
      'head->next = head;   // circular even when empty',
      'Algorithm create(*H)',
      '{',
      '  temp = H;',
      '  repeat until choice != \'y\'',
      '  {',
      '    allocate memory to curr;',
      '    accept curr->data;',
      '    curr->next = H;',
      '    temp->next = curr;',
      '    temp = curr;',
      '    read choice;',
      '  }',
      '}',
      'temp = H->next;',
      'while (temp != H) { print temp->data; temp = temp->next; }',
    ],
    cppCode: [
      'void createAndDisplayCLL(Node* H, int vals[], int n) {',
      '  H->next = H; Node* temp = H;',
      '  for (int i = 0; i < n; i++) {',
      '    Node* curr = new Node{vals[i], H};',
      '    temp->next = curr; temp = curr;',
      '  }',
      '  for (temp = H->next; temp != H; temp = temp->next)',
      '    cout << temp->data << " ";',
      '}',
    ],
    presets: [{ id: 'slide', label: 'H → 5 → 60 → 99 ↺ H' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        2,
        2,
        'Empty circular list: head->next points back to head (@500) so no link is ever NULL.',
        { 'H->next': '@500', temp: '@500' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'cll',
              title: 'Circular Linked List',
              isCircular: true,
              nodes: makeSllNodes([], [], {}, undefined, true, true),
              pointers: [{ name: 'temp', nodeId: 'H', role: 'neutral' }],
            },
          ],
        },
      );

      for (let i = 0; i < vals.length; i++) {
        const sub = vals.slice(0, i + 1);
        const subAddrs = addrs.slice(0, i + 1);
        pushStep(
          steps,
          'swap',
          11,
          5,
          `Allocate ${vals[i]} (@${addrs[i]}) with curr->next = H (@500), link temp->next = curr, and set temp = curr.`,
          { inserted: vals[i], 'curr->next': '@500', temp: `@${addrs[i]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'cll',
                title: 'Building CLL',
                isCircular: true,
                nodes: makeSllNodes(sub, subAddrs, { [i]: 'new' }, undefined, true, true),
                pointers: [{ name: 'temp', nodeId: `n-${addrs[i]}`, role: 'swap' }],
              },
            ],
          },
        );
      }

      pushStep(
        steps,
        'compare',
        16,
        7,
        'Reset temp = H->next (@1000) to begin circular display traversal.',
        { temp: '@1000', printed: '(none)' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'cll',
              title: 'Starting Display Traversal',
              isCircular: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'compare' }, undefined, true, true),
              pointers: [{ name: 'temp', nodeId: 'n-1000', role: 'check' }],
            },
          ],
        },
      );

      vals.forEach((v, i) => {
        pushStep(
          steps,
          'compare',
          17,
          8,
          `while (temp != H): print temp->data (${v}) and advance temp = temp->next.`,
          { temp: `@${addrs[i]}`, printed: vals.slice(0, i + 1).join(', ') },
          {
            type: 'linked-list',
            summaryText: `Output: ${vals.slice(0, i + 1).join(' → ')}`,
            chains: [
              {
                id: 'cll',
                title: 'Traversing CLL (stops when temp == H)',
                isCircular: true,
                nodes: makeSllNodes(vals, addrs, { [i]: 'compare' }, undefined, true, true),
                pointers: [{ name: 'temp', nodeId: `n-${addrs[i]}`, role: 'check' }],
              },
            ],
          },
        );
      });

      pushStep(
        steps,
        'done',
        17,
        7,
        'temp == H (@500): circular condition ends traversal and function returns.',
        { temp: '@500 (H)', output: '5, 60, 99' },
        {
          type: 'linked-list',
          summaryText: 'Output: 5 → 60 → 99',
          chains: [
            {
              id: 'cll',
              title: 'CLL Traversal Complete',
              isCircular: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }, undefined, true, true),
              pointers: [{ name: 'temp', nodeId: 'H', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'dcll-create-display',
    topic: 'linked-lists',
    name: 'DCLL Create & Display',
    sourceRef: 'PDF 1 • §3.6 p.19',
    pseudocode: [
      'Algorithm CreateCDLL(head)',
      '{',
      '  allocate memory to head node;',
      '  head->next = head; head->prev = head;',
      '  temp = head;',
      '  repeat while choice == \'y\'',
      '  {',
      '    curr = allocate memory; accept curr->data;',
      '    temp->next = curr;',
      '    curr->prev = temp;',
      '    curr->next = head;',
      '    head->prev = curr; // header always points to last node',
      '    temp = curr;',
      '  }',
      '}',
      'Display_forward(Head):  temp = head->next; while (temp != head) { print temp->data; temp = temp->next; }',
      'Display_backward(Head): temp = head->prev; while (temp != head) { print temp->data; temp = temp->prev; }',
    ],
    cppCode: [
      'void createAndDisplayDCLL(DNode* head, int vals[], int n, bool forward) {',
      '  head->next = head; head->prev = head;',
      '  for (int i = 0; i < n; i++) {',
      '    appendCircular(head, vals[i]);',
      '  }',
      '  DNode* temp = forward ? head->next : head->prev;',
      '  while (temp != head) {',
      '    cout << temp->data << " ";',
      '    temp = forward ? temp->next : temp->prev;',
      '  }',
      '}',
    ],
    presets: [
      { id: 'forward', label: 'Forward (head->next)' },
      { id: 'backward', label: 'Backward (head->prev)' },
    ],
    buildSteps: (presetId) => {
      const forward = presetId !== 'backward';
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const order = forward ? [0, 1, 2] : [2, 1, 0];
      const steps: StepSnapshot[] = [];
      const visited: number[] = [];

      pushStep(
        steps,
        'compare',
        4,
        2,
        'Initialize empty DCLL: head->next = head and head->prev = head (@500).',
        { head: '@500', dir: forward ? 'FORWARD' : 'BACKWARD' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'Empty DCLL Header',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes([], [], {}, undefined, true, true, true),
              pointers: [{ name: 'head', nodeId: 'H', role: 'pivot' }],
            },
          ],
        },
      );

      for (let i = 0; i < vals.length; i++) {
        pushStep(
          steps,
          'swap',
          12,
          4,
          `Append ${vals[i]} (@${addrs[i]}) between tail and head: curr->next = head and head->prev = curr.`,
          { inserted: vals[i], count: i + 1, 'head->prev': `@${addrs[i]}` },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'dcll',
                title: 'Building Doubly Circular List',
                isCircular: true,
                isDoubly: true,
                nodes: makeSllNodes(vals.slice(0, i + 1), addrs.slice(0, i + 1), { [i]: 'new' }, undefined, true, true, true),
                pointers: [{ name: 'curr', nodeId: `n-${addrs[i]}`, role: 'swap' }],
              },
            ],
          },
        );
      }

      pushStep(
        steps,
        'compare',
        forward ? 16 : 17,
        6,
        forward
          ? 'Start forward display at temp = head->next (05).'
          : 'Start backward display in O(1) directly from tail temp = head->prev (99).',
        { dir: forward ? 'FORWARD' : 'BACKWARD', temp: `@${addrs[order[0]]}` },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'Doubly Circular Linked List',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, {}, undefined, true, true, true),
              pointers: [{ name: 'temp', nodeId: `n-${addrs[order[0]]}`, role: 'check' }],
            },
          ],
        },
      );

      for (const idx of order) {
        visited.push(vals[idx]);
        pushStep(
          steps,
          'compare',
          forward ? 16 : 17,
          8,
          `while (temp != head): print ${vals[idx]} and move temp = ${forward ? 'temp->next' : 'temp->prev'}.`,
          { temp: `@${addrs[idx]}`, printed: visited.join(' → ') },
          {
            type: 'linked-list',
            summaryText: `Output: ${visited.join(' → ')}`,
            chains: [
              {
                id: 'dcll',
                title: 'Doubly Circular Linked List',
                isCircular: true,
                isDoubly: true,
                nodes: makeSllNodes(vals, addrs, { [idx]: 'compare' }, undefined, true, true, true),
                pointers: [{ name: 'temp', nodeId: `n-${addrs[idx]}`, role: 'check' }],
              },
            ],
          },
        );
      }

      pushStep(
        steps,
        'done',
        forward ? 16 : 17,
        7,
        `temp == head (@500): ${forward ? 'forward' : 'backward'} traversal finished.`,
        { output: visited.join(' → ') },
        {
          type: 'linked-list',
          summaryText: `Output: ${visited.join(' → ')}`,
          chains: [
            {
              id: 'dcll',
              title: 'Doubly Circular Linked List',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'settled', 1: 'settled', 2: 'settled' }, undefined, true, true, true),
              pointers: [{ name: 'temp', nodeId: 'H', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'dcll-insert',
    topic: 'linked-lists',
    name: 'DCLL Insert at Pos',
    sourceRef: 'PDF 1 • §3.6 p.20',
    pseudocode: [
      'AddanodeCDLL(head)  // add at position POS',
      '{',
      '  len = lenCDLL(head);',
      '  curr = allocate memory; accept curr->data;',
      '  read POS;',
      '  if (POS > len+1) print "not possible to add";',
      '  else {',
      '    count = 1; prevptr = head; temp = head->next;',
      '    while (temp != head && count < POS)',
      '    { prevptr = temp; temp = temp->next; count++; }',
      '    prevptr->next = curr; curr->prev = prevptr;',
      '    curr->next = temp; temp->prev = curr;',
      '  }',
      '}',
    ],
    cppCode: [
      'void AddanodeCDLL(DNode* head, int data, int POS) {',
      '  int len = lenCDLL(head);',
      '  DNode* curr = new DNode{nullptr, data, nullptr};',
      '  if (POS > len + 1) return;',
      '  int count = 1;',
      '  DNode *prevptr = head, *temp = head->next;',
      '  while (temp != head && count < POS) {',
      '    prevptr = temp; temp = temp->next; count++;',
      '  }',
      '  prevptr->next = curr; curr->prev = prevptr;',
      '  curr->next = temp; temp->prev = curr;',
      '}',
    ],
    presets: [
      { id: 'pos2', label: 'Insert 45 at POS=2' },
      { id: 'pos4', label: 'Insert 45 at End (POS=4)' },
    ],
    buildSteps: (presetId) => {
      const pos = presetId === 'pos4' ? 4 : 2;
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];
      let count = 1;
      let prevIdx = -1;
      let tempIdx = 0;

      pushStep(
        steps,
        'compare',
        8,
        6,
        `Check POS (${pos}) <= len+1 (4); set count = 1, prevptr = head (@500), temp = head->next (@1000).`,
        { POS: pos, len: 3, count, prevptr: '@500', temp: '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'DCLL',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'compare' }, undefined, true, true, true),
              pointers: [
                { name: 'prevptr', nodeId: 'H', role: 'neutral' },
                { name: 'temp', nodeId: 'n-1000', role: 'check' },
              ],
            },
          ],
        },
      );

      while (tempIdx < vals.length && count < pos) {
        prevIdx = tempIdx;
        tempIdx += 1;
        count += 1;
        const tempId = tempIdx < vals.length ? `n-${addrs[tempIdx]}` : 'H';
        pushStep(
          steps,
          'compare',
          10,
          8,
          `while (temp != head && count < POS): advance prevptr and temp; count = ${count}.`,
          { POS: pos, count, prevptr: `@${addrs[prevIdx]}`, temp: tempIdx < vals.length ? `@${addrs[tempIdx]}` : '@500 (head)' },
          {
            type: 'linked-list',
            chains: [
              {
                id: 'dcll',
                title: 'DCLL',
                isCircular: true,
                isDoubly: true,
                nodes: makeSllNodes(vals, addrs, tempIdx < vals.length ? { [tempIdx]: 'compare' } : {}, undefined, true, true, true),
                pointers: [
                  { name: 'prevptr', nodeId: `n-${addrs[prevIdx]}`, role: 'neutral' },
                  { name: 'temp', nodeId: tempId, role: 'check' },
                ],
              },
            ],
          },
        );
      }

      const insertAt = pos - 1;
      const newVals = [...vals.slice(0, insertAt), 45, ...vals.slice(insertAt)];
      const newAddrs = [...addrs.slice(0, insertAt), '2500', ...addrs.slice(insertAt)];
      pushStep(
        steps,
        'swap',
        11,
        10,
        `Wire prevptr->next = curr and curr->prev = prevptr (@${addrs[prevIdx]} ⇄ @2500).`,
        { POS: pos, prevptr: `@${addrs[prevIdx]}`, curr: '@2500' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'Step 1: link prevptr ⇄ curr',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(newVals, newAddrs, { [insertAt]: 'new' }, undefined, true, true, true),
              pointers: [
                { name: 'prevptr', nodeId: `n-${addrs[prevIdx]}`, role: 'check' },
                { name: 'curr', nodeId: 'n-2500', role: 'swap' },
              ],
            },
          ],
        },
      );

      pushStep(
        steps,
        'done',
        12,
        11,
        'Wire curr->next = temp and temp->prev = curr (head->prev stays accurate).',
        { POS: pos, inserted: 45, newLen: newVals.length },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'DCLL after insertion',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(newVals, newAddrs, { [insertAt]: 'settled' }, undefined, true, true, true),
              pointers: [{ name: 'curr', nodeId: 'n-2500', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'dcll-delete',
    topic: 'linked-lists',
    name: 'DCLL Delete at Pos',
    sourceRef: 'PDF 1 • §3.6 p.20',
    pseudocode: [
      'deleteanodeCDLL(head)',
      '{',
      '  len = lenCDLL(head);',
      '  read POS;  // position to delete',
      '  prevptr = head; temp = head->next; count = 1;',
      '  while (temp != head && count < POS)',
      '  { prevptr = temp; temp = temp->next; count++; }',
      '  prevptr->next = temp->next;',
      '  temp->next->prev = prevptr;',
      '  temp->next = temp->prev = NULL;',
      '  free(temp);',
      '}',
    ],
    cppCode: [
      'void deleteanodeCDLL(DNode* head, int POS) {',
      '  int len = lenCDLL(head);',
      '  DNode *prevptr = head, *temp = head->next;',
      '  int count = 1;',
      '  while (temp != head && count < POS) {',
      '    prevptr = temp; temp = temp->next; count++;',
      '  }',
      '  prevptr->next = temp->next;',
      '  temp->next->prev = prevptr;',
      '  temp->next = temp->prev = nullptr;',
      '  delete temp;',
      '}',
    ],
    presets: [{ id: 'pos2', label: 'Delete POS=2 (60, p.20)' }],
    buildSteps: () => {
      const vals = [5, 60, 99];
      const addrs = ['1000', '2000', '3000'];
      const steps: StepSnapshot[] = [];

      pushStep(
        steps,
        'compare',
        5,
        3,
        'Start at count = 1, prevptr = head (@500), temp = head->next (@1000).',
        { POS: 2, count: 1, prevptr: '@500', temp: '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'DCLL [5, 60, 99]',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 0: 'compare' }, undefined, true, true, true),
              pointers: [
                { name: 'prevptr', nodeId: 'H', role: 'neutral' },
                { name: 'temp', nodeId: 'n-1000', role: 'check' },
              ],
            },
          ],
        },
      );

      pushStep(
        steps,
        'compare',
        7,
        6,
        'Move prevptr = 05 and temp = 60 (@2000) to reach POS = 2.',
        { POS: 2, count: 2, prevptr: '@1000', temp: '@2000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'DCLL [5, 60, 99]',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 1: 'compare' }, undefined, true, true, true),
              pointers: [
                { name: 'prevptr', nodeId: 'n-1000', role: 'neutral' },
                { name: 'temp', nodeId: 'n-2000', role: 'check' },
              ],
            },
          ],
        },
      );

      pushStep(
        steps,
        'swap',
        8,
        8,
        'Bypass 60 via prevptr->next = temp->next (99) and temp->next->prev = prevptr (05).',
        { '05->next': '@3000', '99->prev': '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'Bypassing 60',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes(vals, addrs, { 1: 'freed' }, 'n-2000', true, true, true),
              pointers: [{ name: 'temp', nodeId: 'n-2000', role: 'swap' }],
              bypasses: [{ fromNodeId: 'n-1000', toNodeId: 'n-3000', label: '05 ⇄ 99', role: 'swap' }],
            },
          ],
        },
      );

      pushStep(
        steps,
        'done',
        11,
        11,
        'free(temp) removes node 60; DCLL remains circular as H ⇄ 05 ⇄ 99 ↺ H.',
        { freed: 60, remaining: 2 },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'dcll',
              title: 'DCLL after delete',
              isCircular: true,
              isDoubly: true,
              nodes: makeSllNodes([5, 99], ['1000', '3000'], { 0: 'settled', 1: 'settled' }, undefined, true, true, true),
              pointers: [{ name: 'prevptr', nodeId: 'n-1000', role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'poly-add',
    topic: 'linked-lists',
    name: 'Polynomial Addition',
    sourceRef: 'PDF 1 • §4.3 p.22–23',
    pseudocode: [
      'Allocate memory for head; head->exp = -1 // sentinel',
      'Algorithm add(*H1, *H2)',
      '{',
      '  allocate memory for H3; H3->exp = -1;',
      '  t3 = H3; t1 = H1->next; t2 = H2->next;',
      '  while (t1->exp != -1 || t2->exp != -1)',
      '  {',
      '    if (t1->exp == t2->exp)',
      '    {',
      '      allocate memory for temp;',
      '      temp->coef = t1->coef + t2->coef; // add coefficients',
      '      temp->exp = t1->exp;              // copy exponent',
      '      t3->next = temp; temp->next = H3; t3 = temp;',
      '      move t1 to next node; move t2 to next node;',
      '    }',
      '    else',
      '      if (t1->exp < t2->exp) copy node of t2 to end of t3, move t2;',
      '      else copy node of t1 to end of t3, move t1;',
      '  }',
      '}',
    ],
    cppCode: [
      'PolyNode* add(PolyNode* H1, PolyNode* H2) {',
      '  PolyNode *H3 = new PolyNode{0, -1, nullptr};',
      '  H3->next = H3; PolyNode *t3 = H3;',
      '  PolyNode *t1 = H1->next, *t2 = H2->next;',
      '  while (t1->exp != -1 || t2->exp != -1) {',
      '    if (t1->exp == t2->exp) {',
      '      append(t3, H3, t1->coef + t2->coef, t1->exp);',
      '      t1 = t1->next; t2 = t2->next;',
      '    } else if (t1->exp < t2->exp) {',
      '      append(t3, H3, t2->coef, t2->exp); t2 = t2->next;',
      '    } else {',
      '      append(t3, H3, t1->coef, t1->exp); t1 = t1->next;',
      '    }',
      '  }',
      '  return H3;',
      '}',
    ],
    presets: [{ id: 'slide', label: '3x^14+2x^8+1 + 8x^14-3x^10+10x^6' }],
    buildSteps: () => {
      const p1 = [
        { c: 3, e: 14, a: '1100' },
        { c: 2, e: 8, a: '1200' },
        { c: 1, e: 0, a: '1300' },
      ];
      const p2 = [
        { c: 8, e: 14, a: '2100' },
        { c: -3, e: 10, a: '2200' },
        { c: 10, e: 6, a: '2300' },
      ];
      const res: { c: number; e: number; a: string }[] = [];
      const steps: StepSnapshot[] = [];

      const makePolyChain = (
        id: string,
        title: string,
        terms: { c: number; e: number; a: string }[],
        ptrName: string,
        ptrIdx: number,
        ptrRole: LLPointer['role'],
        activeIdx?: number,
        settledAll = false,
      ) => {
        const nodes: LLNode[] = [
          {
            id: `${id}-H`,
            addr: '@500',
            fields: [
              { key: 'coef', value: 'H' },
              { key: 'exp', value: '-1' },
            ],
            state: ptrIdx >= terms.length ? 'compare' : 'pivot',
          },
          ...terms.map((t, idx) => ({
            id: `${id}-${idx}`,
            addr: `@${t.a}`,
            fields: [
              { key: 'coef', value: String(t.c) },
              { key: 'exp', value: String(t.e) },
            ],
            state: (settledAll
              ? 'settled'
              : activeIdx === idx
                ? ptrRole === 'swap'
                  ? 'swap'
                  : 'compare'
                : 'default') as LLNode['state'],
          })),
        ];
        const ptrNodeId = ptrIdx < terms.length ? `${id}-${ptrIdx}` : `${id}-H`;
        return {
          id,
          title,
          isCircular: true,
          nodes,
          pointers: [{ name: ptrName, nodeId: ptrNodeId, role: ptrRole }],
        };
      };

      let i = 0;
      let j = 0;
      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        settledAll = false,
      ) => {
        const polyText =
          res.length === 0
            ? '(empty)'
            : res.map((t, k) => `${k > 0 && t.c >= 0 ? '+ ' : ''}${t.c}x^${t.e}`).join(' ');
        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            t1_exp: i < p1.length ? p1[i].e : -1,
            t2_exp: j < p2.length ? p2[j].e : -1,
            p3_terms: res.length,
          },
          {
            type: 'linked-list',
            summaryText: `p3 so far: ${polyText}`,
            chains: [
              makePolyChain('p1', 'H1 (a)', p1, 't1', i, 'check', i < p1.length ? i : undefined),
              makePolyChain('p2', 'H2 (b)', p2, 't2', j, 'swap', j < p2.length ? j : undefined),
              makePolyChain(
                'p3',
                'H3 (result)',
                res,
                't3',
                res.length > 0 ? res.length - 1 : 0,
                'settled',
                res.length > 0 ? res.length - 1 : undefined,
                settledAll,
              ),
            ],
          },
        );
      };

      emit('compare', 5, 4, 'Initialize circular sentinel H3 (exp = -1) and pointers t1 = H1->next, t2 = H2->next.');

      while (i < p1.length || j < p2.length) {
        const e1 = i < p1.length ? p1[i].e : -1;
        const e2 = j < p2.length ? p2[j].e : -1;
        emit('compare', 6, 5, `while (t1->exp != -1 || t2->exp != -1): compare t1->exp (${e1}) vs t2->exp (${e2}).`);

        if (e1 === e2) {
          const sum = p1[i].c + p2[j].c;
          res.push({ c: sum, e: e1, a: `3${res.length + 1}00` });
          i += 1;
          j += 1;
          emit('swap', 11, 7, `t1->exp == t2->exp (${e1}): add coefs ${p1[i - 1].c} + ${p2[j - 1].c} = ${sum}, link into H3, and move t1 & t2.`);
        } else if (e1 < e2) {
          res.push({ c: p2[j].c, e: p2[j].e, a: `3${res.length + 1}00` });
          j += 1;
          emit('swap', 17, 10, `t1->exp < t2->exp (${e1} < ${e2}): copy ${p2[j - 1].c}x^${e2} to end of t3 and move t2.`);
        } else {
          res.push({ c: p1[i].c, e: p1[i].e, a: `3${res.length + 1}00` });
          i += 1;
          emit('swap', 18, 12, `t1->exp > t2->exp (${e1} > ${e2}): copy ${p1[i - 1].c}x^${e1} to end of t3 and move t1.`);
        }
      }

      emit('done', 6, 15, 'Both lists reached sentinel exp = -1: return H3 (11x^14 - 3x^10 + 2x^8 + 10x^6 + 1x^0).', true);
      return steps;
    },
  },
  {
    id: 'poly-eval',
    topic: 'linked-lists',
    name: 'Polynomial Evaluation',
    sourceRef: 'PDF 1 • §4.4 p.24',
    pseudocode: [
      'Algorithm eval(*H, x)',
      '{',
      '  sum = 0;',
      '  cur = H->next;',
      '  while (not end of list)',
      '  {',
      '    sum = sum + cur->coef * pow(x, cur->exp); // using value of x',
      '    cur = cur->next;                          // move to next node',
      '  }',
      '  print sum;',
      '}',
    ],
    cppCode: [
      'int eval(PolyNode* H, int x) {',
      '  int sum = 0;',
      '  PolyNode* cur = H->next;',
      '  while (cur != nullptr) {',
      '    sum += cur->coef * pow(x, cur->exp);',
      '    cur = cur->next;',
      '  }',
      '  return sum;',
      '}',
    ],
    presets: [{ id: 'slide', label: '2x³ + 5x + 4 at x = 2' }],
    buildSteps: () => {
      const x = 2;
      const terms = [
        { c: 2, e: 3, a: '1000' },
        { c: 5, e: 1, a: '2000' },
        { c: 4, e: 0, a: '3000' },
      ];
      let sum = 0;
      const steps: StepSnapshot[] = [];

      const makeChain = (curIdx: number | null, allDone = false): LLNode[] => [
        { id: 'H', addr: '@500', fields: [{ key: 'header', value: 'H' }], state: 'pivot' },
        ...terms.map((t, i) => ({
          id: `t-${i}`,
          addr: `@${t.a}`,
          fields: [
            { key: 'coef', value: String(t.c) },
            { key: 'exp', value: String(t.e) },
          ],
          state: (allDone
            ? 'settled'
            : curIdx === i
              ? 'compare'
              : curIdx !== null && i < curIdx
                ? 'settled'
                : 'default') as LLNode['state'],
        })),
      ];

      pushStep(
        steps,
        'compare',
        4,
        3,
        `Initialize sum = 0, x = ${x}, and cur = H->next (@1000).`,
        { x, sum, cur: '@1000' },
        {
          type: 'linked-list',
          chains: [
            {
              id: 'pe',
              title: 'Polynomial p(x) = 2x^3 + 5x + 4',
              nodes: makeChain(0),
              pointers: [{ name: 'cur', nodeId: 't-0', role: 'check' }],
            },
          ],
        },
      );

      terms.forEach((t, idx) => {
        const termVal = t.c * Math.pow(x, t.e);
        sum += termVal;
        pushStep(
          steps,
          'swap',
          7,
          5,
          `while (not end of list): add ${t.c} * ${x}^${t.e} = ${termVal} to sum (= ${sum}), and move cur = cur->next.`,
          { x, coef: t.c, exp: t.e, termVal, sum },
          {
            type: 'linked-list',
            summaryText: `sum += ${t.c} × ${x}^${t.e} = ${termVal} → running sum = ${sum}`,
            chains: [
              {
                id: 'pe',
                title: 'Polynomial p(x)',
                nodes: makeChain(idx),
                pointers: [{ name: 'cur', nodeId: `t-${idx}`, role: 'swap' }],
              },
            ],
          },
        );
      });

      pushStep(
        steps,
        'done',
        10,
        8,
        `End of list reached: print sum = ${sum}.`,
        { x, sum, result: sum },
        {
          type: 'linked-list',
          summaryText: `p(${x}) = ${sum}`,
          chains: [
            {
              id: 'pe',
              title: 'Polynomial p(x)',
              nodes: makeChain(null, true),
              pointers: [{ name: 'cur', nodeId: null, role: 'settled' }],
            },
          ],
        },
      );
      return steps;
    },
  },
  {
    id: 'gll-multivariate',
    topic: 'linked-lists',
    name: 'GLL Multivariate Poly',
    sourceRef: 'PDF 1 • §5.4 p.26–27',
    wasPlainEnglish: true,
    textCode: [
      'Flag = 0: a variable is present in the node (e.g. x, y or z).',
      'Flag = 1: a down pointer is present (coefficient is itself a polynomial).',
      'Flag = 2: a coefficient and an exponent are present (a simple term).',
      'Step 1: head node for primary variable x → Flag 0 | x.',
      'Step 2: 9x^5 → constant coeff 9 → Flag 2 | coef 9 | exp 5.',
      'Step 3: 7x^4y → Flag 1 | down ptr | exp 4; down: (Flag 0 | y) → (Flag 2 | 7 | exp 1).',
      'Step 4: 10xz → Flag 1 | down ptr | exp 1; down: (Flag 0 | z) → (Flag 2 | 10 | exp 1).',
    ],
    pseudocode: [],
    cppCode: [
      'GNode* buildMultivariateGLL() {',
      '  GNode* head = makeVar("x"); // Flag=0',
      '  GNode* t1 = makeTerm(9, 5); // Flag=2: 9x^5',
      '  GNode* subY = makeVar("y"); subY->link = makeTerm(7, 1);',
      '  GNode* t2 = makeDown(subY, 4); // Flag=1: (7y)x^4',
      '  GNode* subZ = makeVar("z"); subZ->link = makeTerm(10, 1);',
      '  GNode* t3 = makeDown(subZ, 1); // Flag=1: (10z)x^1',
      '  return linkAll(head, t1, t2, t3);',
      '}',
    ],
    presets: [{ id: 'slide', label: '9x⁵ + 7x⁴y + 10xz (p.27)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];
      const emit = (
        op: StepSnapshot['op'],
        cLine: number,
        tLine: number,
        explanation: string,
        levels: GLLLevel[],
      ) => {
        pushStep(
          steps,
          op,
          1,
          cLine,
          explanation,
          { polynomial: '9x^5 + 7x^4y + 10xz', levels: levels.length },
          {
            type: 'linked-list',
            chains: [],
            gllLevels: levels,
            summaryText: 'Flag 0 = variable · Flag 1 = down pointer · Flag 2 = (coef, exp)',
          },
          tLine,
        );
      };

      emit('compare', 2, 4, 'Step 1: create top-level head node with Flag = 0 for primary variable x.', [
        {
          id: 'lvl-x',
          title: 'Primary Level (variable x)',
          nodes: [{ id: 'gx', flag: 0, valOrPtr: 'x', exp: '0', linkLabel: 'NULL', state: 'compare' }],
        },
      ]);

      emit('swap', 3, 5, 'Step 2: 9x^5 has constant coeff 9, so append Flag = 2 node (coef=9, exp=5).', [
        {
          id: 'lvl-x',
          title: 'Primary Level (variable x)',
          nodes: [
            { id: 'gx', flag: 0, valOrPtr: 'x', exp: '0', linkLabel: 'next', state: 'settled' },
            { id: 'gt1', flag: 2, valOrPtr: '9', exp: '5', linkLabel: 'NULL', state: 'swap' },
          ],
        },
      ]);

      emit('swap', 5, 6, 'Step 3: 7x^4y has sub-polynomial 7y, so build subY and attach Flag = 1 down node (exp=4).', [
        {
          id: 'lvl-x',
          title: 'Primary Level (variable x)',
          nodes: [
            { id: 'gx', flag: 0, valOrPtr: 'x', exp: '0', linkLabel: 'next', state: 'settled' },
            { id: 'gt1', flag: 2, valOrPtr: '9', exp: '5', linkLabel: 'next', state: 'settled' },
            { id: 'gt2', flag: 1, valOrPtr: '↓ y', exp: '4', linkLabel: 'NULL', state: 'swap' },
          ],
        },
        {
          id: 'lvl-y',
          title: 'Down Sub-list (coeff of x^4)',
          nodes: [
            { id: 'gy', flag: 0, valOrPtr: 'y', exp: '0', linkLabel: 'next', state: 'swap' },
            { id: 'gyt', flag: 2, valOrPtr: '7', exp: '1', linkLabel: 'NULL', state: 'swap' },
          ],
        },
      ]);

      emit('done', 8, 7, 'Step 4: 10xz builds subZ → (10, 1) under Flag = 1 (exp=1) and links all top-level nodes.', [
        {
          id: 'lvl-x',
          title: 'Primary Level (variable x)',
          nodes: [
            { id: 'gx', flag: 0, valOrPtr: 'x', exp: '0', linkLabel: 'next', state: 'settled' },
            { id: 'gt1', flag: 2, valOrPtr: '9', exp: '5', linkLabel: 'next', state: 'settled' },
            { id: 'gt2', flag: 1, valOrPtr: '↓ y', exp: '4', linkLabel: 'next', state: 'settled' },
            { id: 'gt3', flag: 1, valOrPtr: '↓ z', exp: '1', linkLabel: 'NULL', state: 'settled' },
          ],
        },
        {
          id: 'lvl-y',
          title: 'Down Sub-list for x^4',
          nodes: [
            { id: 'gy', flag: 0, valOrPtr: 'y', exp: '0', linkLabel: 'next', state: 'settled' },
            { id: 'gyt', flag: 2, valOrPtr: '7', exp: '1', linkLabel: 'NULL', state: 'settled' },
          ],
        },
        {
          id: 'lvl-z',
          title: 'Down Sub-list for x^1',
          nodes: [
            { id: 'gz', flag: 0, valOrPtr: 'z', exp: '0', linkLabel: 'next', state: 'settled' },
            { id: 'gzt', flag: 2, valOrPtr: '10', exp: '1', linkLabel: 'NULL', state: 'settled' },
          ],
        },
      ]);

      return steps;
    },
  },
];
