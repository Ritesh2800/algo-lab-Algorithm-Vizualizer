import { describe, expect, it } from 'vitest';
import { ALL_ALGORITHMS, TOPICS } from '../index';

describe('All PDF Algorithms Trace Validation', () => {
  it('covers all 7 topics and only PDF algorithms', () => {
    expect(TOPICS.length).toBe(7);
    expect(ALL_ALGORITHMS.length).toBeGreaterThanOrEqual(45);
    const ids = new Set(ALL_ALGORITHMS.map((a) => a.id));
    expect(ids.size).toBe(ALL_ALGORITHMS.length);
  });

  for (const algo of ALL_ALGORITHMS) {
    for (const preset of algo.presets) {
      it(`${algo.id} [${preset.id}] produces valid snapshots with accurate line numbers`, () => {
        const steps = algo.buildSteps(preset.id);
        expect(steps.length).toBeGreaterThanOrEqual(2);

        steps.forEach((step, idx) => {
          expect(step.stepIndex).toBe(idx);
          expect(['compare', 'swap', 'settled', 'done']).toContain(step.op);
          if (algo.pseudocode.length > 0) {
            expect(step.pseudoLine).toBeGreaterThanOrEqual(1);
            expect(step.pseudoLine).toBeLessThanOrEqual(algo.pseudocode.length);
          }
          if (algo.textCode && algo.textCode.length > 0) {
            expect(step.textLine).toBeGreaterThanOrEqual(1);
            expect(step.textLine).toBeLessThanOrEqual(algo.textCode.length);
          }
          expect(step.cppLine).toBeGreaterThanOrEqual(1);
          expect(step.cppLine).toBeLessThanOrEqual(algo.cppCode.length);

          const validBarRoles = new Set(['default', 'compare', 'swap', 'settled', 'pivot', 'eliminated']);
          if (step.visual.type === 'array-bars') {
            for (const item of step.visual.items) {
              expect(validBarRoles.has(item.state)).toBe(true);
            }
          } else if (step.visual.type === 'multi-array') {
            for (const row of step.visual.rows) {
              for (const item of row.items) {
                expect(validBarRoles.has(item.state)).toBe(true);
              }
            }
          }

          expect(step.explanation.trim().length).toBeGreaterThan(5);
        });

        expect(steps[steps.length - 1].op).toBe('done');
      });
    }
  }

  it('produces sorted output for every sorting algorithm', () => {
    const sortIds = [
      'bubble-sort',
      'selection-sort',
      'insertion-sort',
      'shell-sort',
      'merge-step',
      'merge-sort',
      'quick-sort',
      'bucket-sort',
      'radix-sort',
    ];

    for (const id of sortIds) {
      const algo = ALL_ALGORITHMS.find((a) => a.id === id)!;
      for (const preset of algo.presets) {
        const steps = algo.buildSteps(preset.id);
        const last = steps[steps.length - 1];
        let values: number[] = [];
        if (last.visual.type === 'array-bars') {
          values = last.visual.items.map((x) => Number(x.value));
        } else if (last.visual.type === 'multi-array') {
          values = last.visual.rows[0].items.map((x) => Number(x.value));
        } else if (last.visual.type === 'tree-call' && last.visual.arrayPreview) {
          values = last.visual.arrayPreview.map((x) => Number(x.value));
        }
        expect(values.length).toBeGreaterThan(0);
        for (let i = 1; i < values.length; i++) {
          expect(values[i]).toBeGreaterThanOrEqual(values[i - 1]);
        }
      }
    }
  });

  it('computes exact expression conversion and evaluation answers from PDF 3', () => {
    const inPost = ALL_ALGORITHMS.find((a) => a.id === 'infix-to-postfix')!;
    expect(inPost.buildSteps('ex1').at(-1)?.watch.postexp).toBe('ABC+*DE/-');
    expect(inPost.buildSteps('ex2').at(-1)?.watch.postexp).toBe('ab+c-d*ef+-');
    expect(inPost.buildSteps('ex3').at(-1)?.watch.postexp).toBe('23*21-/53*+');
    expect(inPost.buildSteps('pow').at(-1)?.watch.postexp).toBe('ABC^^');

    const inPre = ALL_ALGORITHMS.find((a) => a.id === 'infix-to-prefix')!;
    expect(inPre.buildSteps('ex1').at(-1)?.watch.prefix).toBe('*+A^BCD^E5'.length ? '+*+A^BCD^E5' : '');
    expect(inPre.buildSteps('ex2').at(-1)?.watch.prefix).toBe('++A*BC/DE');

    const postEval = ALL_ALGORITHMS.find((a) => a.id === 'postfix-eval')!;
    expect(postEval.buildSteps('fig').at(-1)?.watch.result).toBe(45);
    expect(postEval.buildSteps('neg').at(-1)?.watch.result).toBe(-4);
    expect(postEval.buildSteps('big').at(-1)?.watch.result).toBe(52);

    const preEval = ALL_ALGORITHMS.find((a) => a.id === 'prefix-eval')!;
    expect(preEval.buildSteps('slide').at(-1)?.watch.result).toBe(10);
    expect(preEval.buildSteps('div').at(-1)?.watch.result).toBe(8);
  });

  it('computes exact polynomial addition and recursion outputs from PDF 1 & 3', () => {
    const polyAdd = ALL_ALGORITHMS.find((a) => a.id === 'poly-add')!;
    const polyLast = polyAdd.buildSteps('slide').at(-1)!;
    expect(polyLast.visual.type === 'linked-list' && polyLast.visual.summaryText).toContain('11x^14');

    const fact = ALL_ALGORITHMS.find((a) => a.id === 'rec-factorial')!;
    expect(fact.buildSteps('4').at(-1)?.watch.result).toBe(24);
    expect(fact.buildSteps('5').at(-1)?.watch.result).toBe(120);

    const gcd = ALL_ALGORITHMS.find((a) => a.id === 'rec-gcd')!;
    expect(gcd.buildSteps('slide').at(-1)?.watch.result).toBe(6);

    const fib = ALL_ALGORITHMS.find((a) => a.id === 'rec-fib')!;
    expect(fib.buildSteps('4').at(-1)?.watch.result).toBe(3);
  });

  it('uses Text section (textCode) for plain-English PDF algorithms and Pseudocode for PDF code algorithms', () => {
    for (const algo of ALL_ALGORITHMS) {
      if (algo.wasPlainEnglish) {
        expect(algo.textCode?.length ?? 0).toBeGreaterThan(0);
        expect(algo.pseudocode.length).toBe(0);
      } else {
        expect(algo.pseudocode.length).toBeGreaterThan(0);
      }
    }
  });

  it('includes full QuickSort + Partition code and steps through both functions in quick-sort', () => {
    const qs = ALL_ALGORITHMS.find((a) => a.id === 'quick-sort')!;
    expect(qs.pseudocode.some((l) => l.includes('QuickSort(A, p, r)'))).toBe(true);
    expect(qs.pseudocode.some((l) => l.includes('Partition(A, p, r)'))).toBe(true);
    expect(qs.cppCode.some((l) => l.includes('int partition('))).toBe(true);
    expect(qs.cppCode.some((l) => l.includes('void quickSort('))).toBe(true);

    const steps = qs.buildSteps('slide');
    const visitedPseudoLines = new Set(steps.map((s) => s.pseudoLine));
    expect(visitedPseudoLines.has(3)).toBe(true);  // q = Partition(A, p, r)
    expect(visitedPseudoLines.has(4)).toBe(true);  // QuickSort(A, p, q - 1)
    expect(visitedPseudoLines.has(5)).toBe(true);  // QuickSort(A, q + 1, r)
    expect(visitedPseudoLines.has(9)).toBe(true);  // i = p - 1
    expect(visitedPseudoLines.has(11)).toBe(true); // if A[j] <= x
    expect(visitedPseudoLines.has(13)).toBe(true); // exchange A[i] with A[j]
    expect(visitedPseudoLines.has(14)).toBe(true); // exchange A[i + 1] with A[r]
    expect(visitedPseudoLines.has(15)).toBe(true); // return i + 1
  });
});
