import { motion } from 'motion/react';
import type { MultiArrayVisual } from '../../types/algorithm';
import { ELEMENT_STYLES, POINTER_STYLES, SPRING_SLIDE } from '../../utils/motion';

export interface MultiArrayDiagramProps {
  visual: MultiArrayVisual;
}

export function MultiArrayDiagram({ visual }: MultiArrayDiagramProps) {
  const { rows, buckets, activeDigitLabel, indexTable, headIndex } = visual;

  return (
    <div className="flex w-full flex-col gap-5">
      {/* Row arrays (e.g., Merge a[] & b[], Two Stacks shared array, Bucket/Radix input array) */}
      {rows.map((row) => (
        <div key={row.id} className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-sm font-semibold text-[#ededed]">{row.title}</span>
              {row.subtitle && (
                <span className="font-mono text-xs text-[#8b8b93]">{row.subtitle}</span>
              )}
            </div>

            {row.brackets && row.brackets.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {row.brackets.map((b, i) => {
                  const color =
                    b.role === 'check'
                      ? '#38d9ff'
                      : b.role === 'swap'
                        ? '#ff5a1f'
                        : b.role === 'settled'
                          ? '#5cffb1'
                          : '#a1a1aa';
                  return (
                    <span
                      key={i}
                      className="rounded-[8px] border px-2 py-0.5 font-mono text-[11px]"
                      style={{ borderColor: color, color }}
                    >
                      [{b.start}..{b.end}] {b.label}
                    </span>
                  );
                })}
              </div>
            )}
          </div>

          <div className="w-full overflow-x-auto pb-1">
            <div className="inline-flex min-w-full items-start gap-2">
              {row.items.map((item, idx) => {
                const st = ELEMENT_STYLES[item.state];
                const colPtrs = row.pointers.filter((p) => p.index === idx);
                return (
                  <div key={item.id} className="flex min-w-[50px] flex-1 flex-col items-center gap-1">
                    {/* Pointers above cell */}
                    <div className="flex min-h-[26px] flex-col items-center justify-end gap-0.5">
                      {colPtrs.map((ptr) => {
                        const ps = POINTER_STYLES[ptr.role];
                        return (
                          <motion.span
                            key={`${row.id}-${ptr.name}`}
                            layoutId={`multi-${row.id}-${ptr.name}`}
                            transition={SPRING_SLIDE}
                            className="rounded-[7px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                            style={{ backgroundColor: ps.bg, borderColor: ps.border, color: ps.text }}
                          >
                            {ptr.name} ↓
                          </motion.span>
                        );
                      })}
                    </div>

                    {/* Array cell */}
                    <motion.div
                      layout
                      transition={SPRING_SLIDE}
                      className="flex h-12 w-full items-center justify-center rounded-[8px] border-2 px-1.5 font-mono text-sm font-semibold tabular-nums"
                      style={{
                        backgroundColor: st.bg,
                        borderColor: st.border,
                        color: st.text,
                        borderStyle: item.value === '' || item.value === '—' ? 'dashed' : 'solid',
                      }}
                    >
                      <span>{item.value === '' ? 'empty' : item.value}</span>
                      {st.glyph && (
                        <span className="ml-1 text-[10px]" aria-hidden="true">
                          {st.glyph}
                        </span>
                      )}
                    </motion.div>

                    {/* Index below cell */}
                    <span className="font-mono text-[11px] text-[#8b8b93] tabular-nums">{idx}</span>
                  </div>
                );
              })}

              {row.showEndSlot && (
                <div className="flex min-w-[50px] flex-col items-center gap-1">
                  <div className="flex min-h-[26px] flex-col items-center justify-end gap-0.5">
                    {row.pointers
                      .filter((p) => p.index >= row.items.length)
                      .map((ptr) => {
                        const ps = POINTER_STYLES[ptr.role];
                        return (
                          <motion.span
                            key={`${row.id}-${ptr.name}-end`}
                            layoutId={`multi-${row.id}-${ptr.name}`}
                            transition={SPRING_SLIDE}
                            className="rounded-[7px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold"
                            style={{ backgroundColor: ps.bg, borderColor: ps.border, color: ps.text }}
                          >
                            {ptr.name} ↓
                          </motion.span>
                        );
                      })}
                  </div>
                  <div className="flex h-12 w-full items-center justify-center rounded-[8px] border border-dashed border-[#242429] bg-[#0a0a0c] px-2 font-mono text-[11px] text-[#8b8b93]">
                    {row.endLabel ?? 'end'}
                  </div>
                  <span className="font-mono text-[11px] text-[#8b8b93]">
                    {row.items.length}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ))}

      {/* Buckets row (Bucket Sort counters or Radix Sort 0..9 queues) */}
      {buckets && buckets.length > 0 && (
        <div className="flex flex-col gap-2 border-t border-[#1b1b1d] pt-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-semibold text-[#a1a1aa]">
              {activeDigitLabel ?? 'Buckets'}
            </span>
          </div>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
            {buckets.map((bucket) => {
              const border =
                bucket.active && bucket.role === 'swap'
                  ? '#ff5a1f'
                  : bucket.active && bucket.role === 'settled'
                    ? '#5cffb1'
                    : bucket.active
                      ? '#38d9ff'
                      : '#1b1b1d';
              const bg =
                bucket.active && bucket.role === 'swap'
                  ? '#261007'
                  : bucket.active && bucket.role === 'settled'
                    ? '#072417'
                    : bucket.active
                      ? '#081f28'
                      : '#0b0b0e';
              return (
                <div
                  key={bucket.id}
                  className="flex min-h-[72px] flex-col justify-between rounded-[8px] border-2 p-1.5 transition-colors duration-150"
                  style={{ borderColor: border, backgroundColor: bg }}
                >
                  <div className="flex flex-col items-center gap-1">
                    {bucket.items.length === 0 ? (
                      <span className="font-mono text-[10px] text-[#8b8b93]">·</span>
                    ) : (
                      bucket.items.map((val, idx) => (
                        <span
                          key={idx}
                          className="w-full rounded-[5px] bg-[#16161b] px-1 py-0.5 text-center font-mono text-[11px] font-semibold text-[#ededed] tabular-nums"
                        >
                          {val}
                        </span>
                      ))
                    )}
                  </div>
                  <span className="mt-1 border-t border-[#1b1b1d] pt-1 text-center font-mono text-[10px] text-[#a1a1aa]">
                    {bucket.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Index-Link realization table (PDF 1 §1.5) */}
      {indexTable && indexTable.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 font-mono text-xs text-[#a1a1aa]">
            <span className="rounded-[8px] border border-[#38d9ff] bg-[#081f28] px-2 py-0.5 text-[#38d9ff]">
              Head = {headIndex}
            </span>
            <span>next = Link[curr] (-1 means NULL)</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {indexTable.map((row) => (
              <div
                key={row.index}
                className={`flex items-center justify-between rounded-[8px] border-2 px-3 py-2 font-mono text-xs transition-colors duration-150 ${
                  row.active
                    ? 'border-[#38d9ff] bg-[#081f28] text-[#38d9ff]'
                    : row.visited
                      ? 'border-[#5cffb1] bg-[#072417] text-[#5cffb1]'
                      : 'border-[#1b1b1d] bg-[#0b0b0e] text-[#ededed]'
                }`}
              >
                <span className="text-[#8b8b93]">[{row.index}]</span>
                <span className="font-semibold">{row.data}</span>
                <span className="rounded-[5px] border border-[#242429] bg-[#101014] px-1.5 py-0.5 text-[11px] text-[#a1a1aa]">
                  → {row.link}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
