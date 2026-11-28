import type { AlgorithmDefinition, JobLane, QueueSlot, StepSnapshot } from '../types/algorithm';
import { pushStep } from './helpers';

export const QUEUE_ALGORITHMS: AlgorithmDefinition[] = [
  {
    id: 'queue-linear',
    topic: 'queues',
    name: 'Linear Queue (Array)',
    sourceRef: 'PDF 3 • §3.3 p.25–27',
    pseudocode: [
      'Algorithm AddQ(q[], elem) / DelQ(q[])',
      '  // initially front = rear = -1',
      '  AddQ(elem): if (rear == size - 1) print "Queue is full"',
      '    else rear = rear + 1; q[rear] = elem',
      '  DelQ(): if (rear == front) print "Queue is empty"',
      '    else front = front + 1; elem = q[front]; return elem',
    ],
    cppCode: [
      'void AddQ(int q[], int elem) {',
      '  if (rear == size - 1) cout << "Queue is full";',
      '  else q[++rear] = elem;',
      '}',
      'int DelQ(int q[]) {',
      '  if (rear == front) { cout << "Queue is empty"; return -1; }',
      '  return q[++front];',
      '}',
    ],
    presets: [
      { id: 'slide', label: 'Slide Trace (p.26–27)' },
      { id: 'false-full', label: 'False Overflow Demo (p.27)' },
    ],
    buildSteps: (presetId) => {
      const size = 5;
      const arr: (string | null)[] = Array(size).fill(null);
      const wasted = new Set<number>();
      let front = -1;
      let rear = -1;
      const steps: StepSnapshot[] = [];

      const ops: ({ type: 'add'; v: number } | { type: 'del' })[] =
        presetId === 'false-full'
          ? [
              { type: 'add', v: 1 },
              { type: 'add', v: 2 },
              { type: 'add', v: 3 },
              { type: 'add', v: 4 },
              { type: 'add', v: 5 },
              { type: 'del' },
              { type: 'del' },
              { type: 'add', v: 6 },
            ]
          : [
              { type: 'add', v: 10 },
              { type: 'add', v: 18 },
              { type: 'del' },
              { type: 'add', v: 20 },
              { type: 'del' },
              { type: 'del' },
              { type: 'del' },
            ];

      const makeSlots = (activeIdx?: number, role: QueueSlot['state'] = 'default'): QueueSlot[] =>
        arr.map((val, idx) => ({
          index: idx,
          value: val,
          state: activeIdx === idx ? role : wasted.has(idx) ? 'wasted' : 'default',
        }));

      pushStep(
        steps,
        'compare',
        2,
        1,
        `Initialize empty linear queue of size ${size} with front = -1 and rear = -1.`,
        { front, rear, size, status: 'empty' },
        { type: 'queue', variant: 'linear', slots: makeSlots(), front, rear },
      );

      for (const act of ops) {
        if (act.type === 'add') {
          if (rear === size - 1) {
            pushStep(
              steps,
              'swap',
              3,
              2,
              `AddQ(${act.v}) fails: rear == size - 1 (${size - 1}) triggers "Queue is full" even though cells 0..${front} are freed!`,
              { op: `AddQ(${act.v})`, front, rear, wastedCells: front + 1 },
              {
                type: 'queue',
                variant: 'linear',
                slots: makeSlots(),
                front,
                rear,
                statusBanner: {
                  text: 'False overflow: rear == size - 1 while freed cells at front stay unusable',
                  role: 'error',
                },
              },
            );
          } else {
            rear += 1;
            arr[rear] = String(act.v);
            pushStep(
              steps,
              'swap',
              4,
              3,
              `AddQ(${act.v}): increment rear to ${rear} and insert ${act.v} at q[${rear}].`,
              { op: `AddQ(${act.v})`, front, rear },
              { type: 'queue', variant: 'linear', slots: makeSlots(rear, 'swap'), front, rear },
            );
          }
        } else {
          if (rear === front) {
            pushStep(
              steps,
              'swap',
              5,
              6,
              `DelQ() fails: front == rear (${front}) → "Queue is empty" (underflow).`,
              { op: 'DelQ()', front, rear, status: 'empty' },
              {
                type: 'queue',
                variant: 'linear',
                slots: makeSlots(),
                front,
                rear,
                statusBanner: { text: 'Queue is empty (underflow)', role: 'error' },
              },
            );
          } else {
            front += 1;
            const elem = arr[front];
            arr[front] = null;
            wasted.add(front);
            pushStep(
              steps,
              'settled',
              6,
              7,
              `DelQ(): advance front to ${front} and remove ${elem} (cell ${front} is now unused).`,
              { op: 'DelQ()', front, rear, removed: elem ?? '-' },
              {
                type: 'queue',
                variant: 'linear',
                slots: makeSlots(front, 'settled'),
                front,
                rear,
                statusBanner: { text: `Removed E = ${elem}`, role: 'settled' },
              },
            );
          }
        }
      }

      pushStep(
        steps,
        'done',
        1,
        8,
        'Linear queue sequence finished.',
        { front, rear },
        { type: 'queue', variant: 'linear', slots: makeSlots(), front, rear },
      );
      return steps;
    },
  },
  {
    id: 'queue-circular',
    topic: 'queues',
    name: 'Circular Queue',
    sourceRef: 'PDF 3 • §3.4 p.27–28',
    pseudocode: [
      '// Initially front = rear = 0',
      'Algorithm AddCQ(elem)',
      '  if ((rear+1)%n == front)',
      '    Print "queue full"',
      '  else { rear=(rear+1)%n; Q[rear]=elem; }',
      'Algorithm DelCQ()',
      '  if (front==rear) Print "queue empty"',
      '  else { front=(front+1)%n; return Q[front]; }',
    ],
    cppCode: [
      'void AddCQ(int elem) {',
      '  if ((rear + 1) % n == front) cout << "queue full";',
      '  else { rear = (rear + 1) % n; Q[rear] = elem; }',
      '}',
      'int DelCQ() {',
      '  if (front == rear) { cout << "queue empty"; return -1; }',
      '  front = (front + 1) % n;',
      '  return Q[front];',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Slide Trace n=5 (p.28)' }],
    buildSteps: () => {
      const n = 5;
      const arr: (string | null)[] = Array(n).fill(null);
      let front = 0;
      let rear = 0;
      const steps: StepSnapshot[] = [];

      const ops: ({ type: 'add'; v: number } | { type: 'del' })[] = [
        { type: 'add', v: 10 },
        { type: 'add', v: 20 },
        { type: 'add', v: 30 },
        { type: 'add', v: 40 },
        { type: 'add', v: 50 },
        { type: 'del' },
        { type: 'del' },
        { type: 'add', v: 50 },
        { type: 'add', v: 60 },
        { type: 'add', v: 70 },
      ];

      const makeSlots = (active?: number, role: QueueSlot['state'] = 'default'): QueueSlot[] =>
        arr.map((v, idx) => ({
          index: idx,
          value: v,
          state: active === idx ? role : idx === front ? 'reserved' : 'default',
        }));

      pushStep(
        steps,
        'compare',
        1,
        1,
        `Initialize circular queue of size n = ${n} with front = 0, rear = 0 (holds up to n - 1 = 4 items).`,
        { n, front, rear },
        { type: 'queue', variant: 'circular', capacity: n, slots: makeSlots(), front, rear },
      );

      for (const act of ops) {
        if (act.type === 'add') {
          const nextRear = (rear + 1) % n;
          if (nextRear === front) {
            pushStep(
              steps,
              'swap',
              4,
              2,
              `AddCQ(${act.v}) rejected: (${rear} + 1) % ${n} == ${front} (front) → queue full.`,
              { op: `AddCQ(${act.v})`, front, rear, nextRear },
              {
                type: 'queue',
                variant: 'circular',
                capacity: n,
                slots: makeSlots(),
                front,
                rear,
                statusBanner: { text: `FULL on AddCQ(${act.v})`, role: 'error' },
              },
            );
          } else {
            const wrapped = nextRear < rear;
            rear = nextRear;
            arr[rear] = String(act.v);
            pushStep(
              steps,
              'swap',
              5,
              3,
              `AddCQ(${act.v}): rear moves to (${rear === 0 ? n - 1 : rear - 1}+1)%${n} = ${rear}${wrapped ? ' (wrapped around!)' : ''}; Q[${rear}] = ${act.v}.`,
              { op: `AddCQ(${act.v})`, front, rear, wrapped: String(wrapped) },
              { type: 'queue', variant: 'circular', capacity: n, slots: makeSlots(rear, 'swap'), front, rear },
            );
          }
        } else if (front === rear) {
          pushStep(
            steps,
            'swap',
            7,
            6,
            `DelCQ() rejected: front == rear (${front}) → queue empty (underflow).`,
            { op: 'DelCQ()', front, rear, status: 'empty' },
            {
              type: 'queue',
              variant: 'circular',
              capacity: n,
              slots: makeSlots(),
              front,
              rear,
              statusBanner: { text: 'UNDERFLOW: front == rear (queue empty)', role: 'error' },
            },
          );
        } else {
          front = (front + 1) % n;
          const elem = arr[front];
          arr[front] = null;
          pushStep(
            steps,
            'settled',
            8,
            7,
            `DelCQ(): advance front to ${front}, remove ${elem}, freeing slot ${front} for wrap-around reuse.`,
            { op: 'DelCQ()', front, rear, removed: elem ?? '-' },
            {
              type: 'queue',
              variant: 'circular',
              capacity: n,
              slots: makeSlots(front, 'settled'),
              front,
              rear,
              statusBanner: { text: `Dequeued ${elem}`, role: 'settled' },
            },
          );
        }
      }

      pushStep(
        steps,
        'done',
        2,
        9,
        'Circular queue trace complete: wrap-around successfully reused freed slots 0 and 1.',
        { front, rear },
        { type: 'queue', variant: 'circular', capacity: n, slots: makeSlots(), front, rear },
      );
      return steps;
    },
  },
  {
    id: 'queue-linked',
    topic: 'queues',
    name: 'Linked Queue',
    sourceRef: 'PDF 3 • §3.5 p.29–30',
    pseudocode: [
      'int isempty() { if(front->next==NULL) return(1); else return(0); }',
      'void enqueue(int element)',
      '{',
      '  new_node=getnode(element);',
      '  if(isempty()) { front->next=new_node; rear=new_node; }',
      '  else { rear->next=new_node; rear=new_node; }',
      '}',
      'int dequeue()',
      '{',
      '  if(isempty()) return(-1);',
      '  else { temp=front->next; element=temp->data;',
      '    front->next=temp->next; free(temp);',
      '    if(front->next==NULL) rear=NULL; return(element); }',
      '}',
    ],
    cppCode: [
      'void enqueue(int elem) {',
      '  Node* nn = new Node{elem, nullptr};',
      '  if (front->next == nullptr) front->next = rear = nn;',
      '  else { rear->next = nn; rear = nn; }',
      '}',
      'int dequeue() {',
      '  if (front->next == nullptr) return -1;',
      '  Node* temp = front->next; int val = temp->data;',
      '  front->next = temp->next; delete temp;',
      '  if (front->next == nullptr) rear = nullptr;',
      '  return val;',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Enqueue 10,20,30 & Dequeue (p.30)' }],
    buildSteps: () => {
      const nodes: { v: number; a: string }[] = [];
      let nextAddr = 1000;
      const steps: StepSnapshot[] = [];

      const emit = (
        op: StepSnapshot['op'],
        pLine: number,
        cLine: number,
        explanation: string,
        highlightId?: string,
      ) => {
        const listNodes = [
          {
            id: 'front-h',
            addr: '@500',
            fields: [
              { key: 'data', value: 'H' },
              { key: 'next', value: nodes[0]?.a ?? 'NULL' },
            ],
            state: 'pivot' as const,
          },
          ...nodes.map((nd, idx) => ({
            id: `lq-${nd.a}`,
            addr: `@${nd.a}`,
            fields: [
              { key: 'data', value: String(nd.v) },
              { key: 'next', value: nodes[idx + 1]?.a ?? 'NULL' },
            ],
            state: (highlightId === `lq-${nd.a}` ? (op === 'swap' ? 'new' : 'settled') : 'default') as 'new' | 'settled' | 'default',
          })),
        ];

        pushStep(
          steps,
          op,
          pLine,
          cLine,
          explanation,
          {
            front: '@500',
            rear: nodes.length > 0 ? `@${nodes[nodes.length - 1].a}` : 'NULL',
            count: nodes.length,
          },
          {
            type: 'queue',
            variant: 'linked',
            linkedChain: {
              id: 'lq',
              title: 'Linked Queue (header front, tail rear)',
              nodes: listNodes,
              pointers: [
                { name: 'front', nodeId: 'front-h', role: 'check' },
                { name: 'rear', nodeId: nodes.length > 0 ? `lq-${nodes[nodes.length - 1].a}` : null, role: 'swap' },
              ],
            },
          },
        );
      };

      emit('compare', 1, 1, 'Empty linked queue: header front->next = NULL and rear = NULL.');
      for (const v of [10, 20, 30]) {
        const a = String(nextAddr);
        nextAddr += 1000;
        const wasEmpty = nodes.length === 0;
        nodes.push({ v, a });
        emit(
          'swap',
          wasEmpty ? 5 : 6,
          wasEmpty ? 3 : 4,
          wasEmpty
            ? `enqueue(${v}): allocate @${a}; queue was empty, so front->next = rear = @${a}.`
            : `enqueue(${v}): allocate @${a}; link rear->next = @${a} and advance rear = @${a}.`,
          `lq-${a}`,
        );
      }

      const removed = nodes.shift()!;
      emit(
        'done',
        12,
        9,
        `dequeue(): free first node ${removed.v} (@${removed.a}), update front->next = @${nodes[0].a}, return ${removed.v}.`,
        `lq-${nodes[0].a}`,
      );
      return steps;
    },
  },
  {
    id: 'deque',
    topic: 'queues',
    name: 'Double Ended Queue (Deque)',
    sourceRef: 'PDF 3 • §3.6 p.31',
    wasPlainEnglish: true,
    textCode: [
      'Double-ended queue (Deque): insertion and deletion at both front and rear ends.',
      'pushFront(x): insert element x at the front end.',
      'pushRear(x): insert element x at the rear end.',
      'popFront(): remove and return element from the front end.',
      'popRear(): remove and return element from the rear end.',
    ],
    pseudocode: [],
    cppCode: [
      'deque<char> dq;',
      'dq.push_front(\'a\'); // [a]',
      'dq.push_front(\'b\'); // [b, a]',
      'dq.push_back(\'c\');  // [b, a, c]',
      'dq.pop_front();     // [a, c]',
      'dq.pop_back();      // [a]',
    ],
    presets: [{ id: 'slide', label: 'Slide Sequence (p.31)' }],
    buildSteps: () => {
      const items: { id: string; value: string }[] = [];
      const steps: StepSnapshot[] = [];
      let uid = 0;

      const emit = (
        op: StepSnapshot['op'],
        cLine: number,
        tLine: number,
        explanation: string,
        action: string,
        highlightId?: string,
      ) => {
        pushStep(
          steps,
          op,
          1,
          cLine,
          explanation,
          {
            op: action,
            front: items[0]?.value ?? 'empty',
            rear: items[items.length - 1]?.value ?? 'empty',
            size: items.length,
          },
          {
            type: 'queue',
            variant: 'deque',
            dequeItems: items.map((it) => ({
              ...it,
              state: it.id === highlightId ? (op === 'swap' ? 'swap' : 'settled') : 'default',
            })),
          },
          tLine,
        );
      };

      emit('compare', 1, 1, 'Start with an empty double-ended queue (deque).', 'init');

      items.unshift({ id: `dq-${uid++}`, value: 'a' });
      emit('swap', 2, 2, "pushFront('a'): insert 'a' at the front → [a].", "pushFront('a')", items[0].id);

      items.unshift({ id: `dq-${uid++}`, value: 'b' });
      emit('swap', 3, 2, "pushFront('b'): insert 'b' at the front → [b, a].", "pushFront('b')", items[0].id);

      items.push({ id: `dq-${uid++}`, value: 'c' });
      emit('swap', 4, 3, "pushRear('c'): insert 'c' at the rear → [b, a, c].", "pushRear('c')", items[items.length - 1].id);

      const pf = items.shift()!;
      emit('settled', 5, 4, `popFront(): remove '${pf.value}' from front → [a, c].`, 'popFront()');

      const pr = items.pop()!;
      emit('done', 6, 5, `popRear(): remove '${pr.value}' from rear → [a].`, 'popRear()', items[0]?.id);
      return steps;
    },
  },
  {
    id: 'job-scheduling',
    topic: 'queues',
    name: 'Job Scheduling (OS Queues)',
    sourceRef: 'PDF 3 • §3.7 p.32',
    wasPlainEnglish: true,
    textCode: [
      'Arriving jobs enter the Job Queue in FIFO order.',
      'Admitted processes wait in the Ready Queue for CPU allocation.',
      'Dispatch selects the front process from the Ready Queue to run on the CPU.',
      'If the process requests I/O (e.g., printer/disk), it moves to the Device Queue.',
      'When I/O completes, the process returns to the tail of the Ready Queue.',
      'When execution finishes, the process exits and is terminated.',
    ],
    pseudocode: [],
    cppCode: [
      'void scheduleJobs(queue<string>& ready, queue<string>& dev) {',
      '  while (!ready.empty() || !dev.empty()) {',
      '    string p = ready.front(); ready.pop(); // dispatch to CPU',
      '    if (needsIO(p)) dev.push(p);           // blocked on I/O',
      '    else terminate(p);',
      '    if (!dev.empty()) { ready.push(dev.front()); dev.pop(); }',
      '  }',
      '}',
    ],
    presets: [{ id: 'slide', label: 'Jobs P1, P2, P3 (p.32)' }],
    buildSteps: () => {
      const steps: StepSnapshot[] = [];
      const emit = (
        op: StepSnapshot['op'],
        cLine: number,
        tLine: number,
        explanation: string,
        lanes: JobLane[],
        cpuJob: string,
      ) => {
        pushStep(
          steps,
          op,
          1,
          cLine,
          explanation,
          { CPU: cpuJob },
          { type: 'queue', variant: 'job-scheduling', jobLanes: lanes },
          tLine,
        );
      };

      emit('compare', 1, 1, 'Jobs P1, P2, P3 enter the system Job Queue in FIFO order.', [
        { id: 'job', title: 'Job Queue', active: true, items: [{ id: 'P1', name: 'P1', state: 'compare' }, { id: 'P2', name: 'P2', state: 'default' }, { id: 'P3', name: 'P3', state: 'default' }] },
        { id: 'ready', title: 'Ready Queue', items: [] },
        { id: 'cpu', title: 'CPU', items: [] },
        { id: 'dev', title: 'Device Queue (I/O)', items: [] },
      ], 'idle');

      emit('swap', 2, 2, 'Admit P1, P2, P3 into Ready Queue and begin scheduling.', [
        { id: 'job', title: 'Job Queue', items: [] },
        { id: 'ready', title: 'Ready Queue', active: true, items: [{ id: 'P1', name: 'P1', state: 'swap' }, { id: 'P2', name: 'P2', state: 'default' }, { id: 'P3', name: 'P3', state: 'default' }] },
        { id: 'cpu', title: 'CPU', items: [] },
        { id: 'dev', title: 'Device Queue (I/O)', items: [] },
      ], 'idle');

      emit('swap', 3, 3, 'Dispatch front job P1 from Ready Queue onto the CPU.', [
        { id: 'job', title: 'Job Queue', items: [] },
        { id: 'ready', title: 'Ready Queue', items: [{ id: 'P2', name: 'P2', state: 'default' }, { id: 'P3', name: 'P3', state: 'default' }] },
        { id: 'cpu', title: 'CPU', active: true, items: [{ id: 'P1', name: 'P1', state: 'compare' }] },
        { id: 'dev', title: 'Device Queue (I/O)', items: [] },
      ], 'P1');

      emit('swap', 4, 4, 'P1 requests I/O → move P1 to Device Queue and dispatch P2 to CPU.', [
        { id: 'job', title: 'Job Queue', items: [] },
        { id: 'ready', title: 'Ready Queue', items: [{ id: 'P3', name: 'P3', state: 'default' }] },
        { id: 'cpu', title: 'CPU', active: true, items: [{ id: 'P2', name: 'P2', state: 'swap' }] },
        { id: 'dev', title: 'Device Queue (I/O)', active: true, items: [{ id: 'P1', name: 'P1', state: 'compare' }] },
      ], 'P2');

      emit('settled', 6, 5, 'P2 terminates; P1 I/O completes and returns to the tail of Ready Queue [P3, P1].', [
        { id: 'job', title: 'Terminated: P2 ✓', items: [{ id: 'P2', name: 'P2 ✓', state: 'settled' }] },
        { id: 'ready', title: 'Ready Queue', active: true, items: [{ id: 'P3', name: 'P3', state: 'default' }, { id: 'P1', name: 'P1', state: 'settled' }] },
        { id: 'cpu', title: 'CPU', items: [] },
        { id: 'dev', title: 'Device Queue (I/O)', items: [] },
      ], 'idle');

      emit('done', 5, 6, 'P3 and P1 complete execution and are terminated.', [
        { id: 'job', title: 'Terminated', active: true, items: [{ id: 'P2', name: 'P2 ✓', state: 'settled' }, { id: 'P3', name: 'P3 ✓', state: 'settled' }, { id: 'P1', name: 'P1 ✓', state: 'settled' }] },
        { id: 'ready', title: 'Ready Queue', items: [] },
        { id: 'cpu', title: 'CPU', items: [] },
        { id: 'dev', title: 'Device Queue (I/O)', items: [] },
      ], 'done');
      return steps;
    },
  },
];
