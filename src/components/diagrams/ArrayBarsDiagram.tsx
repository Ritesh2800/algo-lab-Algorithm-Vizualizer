import { motion } from 'motion/react';
import type { ArrayBarsVisual } from '../../types/algorithm';
import { ELEMENT_STYLES, POINTER_STYLES, SPRING_SLIDE } from '../../utils/motion';

export interface ArrayBarsDiagramProps {
  visual: ArrayBarsVisual;
}

const BRACKET_COLORS = {
  check: '#38d9ff',
  swap: '#ff5a1f',
  settled: '#5cffb1',
  pivot: '#ffffff',
  neutral: '#a1a1aa',
  muted: '#8b8b93',
};

export function ArrayBarsDiagram({ visual }: ArrayBarsDiagramProps) {
  const { items, pointers, brackets = [], targetBanner, passLabel, sentinelIndex, linkSpan } = visual;
  const n = items.length;
  const numericValues = items.map((item) => (typeof item.value === 'number' ? item.value : 1));
  const maxVal = Math.max(1, ...numericValues.map((v) => Math.abs(v)));

  const leftOutPointers = pointers.filter((p) => p.index < 0);
  const rightOutPointers = pointers.filter((p) => p.index >= n);

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Optional target / pass context */}
      {(targetBanner || passLabel) && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {targetBanner && (
            <span className="rounded-[8px] border border-[#2c2c31] bg-[#0e0e12] px-2.5 py-1 text-[#ededed]">
              {targetBanner}
            </span>
          )}
          {passLabel && (
            <span className="rounded-[8px] border border-[#1b1b1d] bg-[#0b0b0e] px-2.5 py-1 text-[#a1a1aa]">
              {passLabel}
            </span>
          )}
        </div>
      )}

      {/* Main array visualization container */}
      <div className="w-full overflow-x-auto pb-1">
        <div className="mx-auto flex min-w-[320px] max-w-full flex-col gap-2">
          {/* Brackets above showing regions (e.g., "<= pivot", "sorted") */}
          {brackets.length > 0 && (
            <div
              className="grid gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            >
              {brackets.map((b, idx) => {
                const startCol = Math.max(0, b.start) + 1;
                const endCol = Math.min(n - 1, b.end) + 2;
                if (endCol <= startCol) return null;
                const color = BRACKET_COLORS[b.role];
                return (
                  <div
                    key={`${b.label}-${idx}`}
                    style={{
                      gridColumn: `${startCol} / ${endCol}`,
                      gridRow: 1,
                    }}
                    className="flex flex-col items-center"
                  >
                    <span
                      className="mb-1 truncate px-1 font-mono text-[10px] font-medium sm:text-[11px]"
                      style={{ color }}
                    >
                      {b.label}
                    </span>
                    <div
                      className="h-2 w-full rounded-t-[4px] border-t-2 border-r-2 border-l-2"
                      style={{ borderColor: color }}
                      aria-hidden="true"
                    />
                  </div>
                );
              })}
            </div>
          )}

          {/* Optional Shell Sort gap connector */}
          {linkSpan && linkSpan[0] >= 0 && linkSpan[1] < n && (
            <div
              className="grid gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            >
              <div
                style={{ gridColumn: `${linkSpan[0] + 1} / ${linkSpan[1] + 2}` }}
                className="flex flex-col items-center"
              >
                <span className="mb-0.5 font-mono text-[10px] font-medium text-[#38d9ff]">
                  gap = {linkSpan[1] - linkSpan[0]}
                </span>
                <div className="h-2 w-full rounded-t-[6px] border-t-2 border-r-2 border-l-2 border-[#38d9ff]" />
              </div>
            </div>
          )}

          {/* Bars with values ABOVE each bar */}
          <div
            className="grid items-end gap-1.5 pt-2 sm:gap-2"
            style={{
              gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
              minHeight: '196px',
            }}
          >
            {items.map((item, idx) => {
              const style = ELEMENT_STYLES[item.state];
              const numeric = typeof item.value === 'number' ? Math.abs(item.value) : 1;
              const ratio = numeric / maxVal;
              const barHeight = Math.round(32 + ratio * 124);
              const isSentinel = sentinelIndex === idx;

              return (
                <motion.div
                  key={item.id}
                  layout
                  transition={SPRING_SLIDE}
                  aria-label={`Index ${idx}, value ${item.value}, state ${style.ariaState}`}
                  className="flex flex-col items-center justify-end"
                >
                  {/* Value above bar */}
                  <span
                    className="mb-1.5 font-mono text-xs font-semibold tabular-nums sm:text-[13px]"
                    style={{ color: style.text }}
                  >
                    {item.value}
                  </span>

                  {/* Bar */}
                  <div
                    className="relative flex w-full flex-col items-center justify-end rounded-[8px] border-2 px-0.5 pb-1.5 transition-colors duration-150"
                    style={{
                      height: `${barHeight}px`,
                      backgroundColor: style.bg,
                      borderColor: style.border,
                      borderStyle: item.state === 'eliminated' || isSentinel ? 'dashed' : 'solid',
                    }}
                  >
                    {style.glyph && (
                      <span
                        className="font-mono text-[10px] font-bold leading-none select-none"
                        style={{ color: style.text }}
                        aria-hidden="true"
                      >
                        {style.glyph}
                      </span>
                    )}
                    {isSentinel && (
                      <span className="mt-1 font-mono text-[9px] uppercase text-[#a1a1aa]">
                        sent
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Index row directly under bars */}
          <div
            className="grid gap-1.5 border-t border-[#1b1b1d] pt-1.5 sm:gap-2"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
          >
            {items.map((_, idx) => (
              <div key={`idx-${idx}`} className="text-center font-mono text-[11px] text-[#8b8b93] tabular-nums">
                {idx}
              </div>
            ))}
          </div>

          {/* Pointer tags under indexes */}
          <div className="relative flex items-start gap-2">
            {leftOutPointers.length > 0 && (
              <div className="flex shrink-0 flex-col gap-1">
                {leftOutPointers.map((ptr) => {
                  const ps = POINTER_STYLES[ptr.role];
                  return (
                    <motion.span
                      key={ptr.name}
                      layoutId={`ptr-${ptr.name}`}
                      transition={SPRING_SLIDE}
                      className="rounded-[8px] border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                      style={{ backgroundColor: ps.bg, borderColor: ps.border, color: ps.text }}
                    >
                      {ptr.name}={ptr.index}
                    </motion.span>
                  );
                })}
              </div>
            )}

            <div
              className="grid flex-1 gap-1.5 sm:gap-2"
              style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            >
              {items.map((_, colIdx) => {
                const colPtrs = pointers.filter((p) => p.index === colIdx);
                return (
                  <div key={`ptrs-${colIdx}`} className="flex min-h-[28px] flex-col items-center gap-1">
                    {colPtrs.map((ptr) => {
                      const ps = POINTER_STYLES[ptr.role];
                      return (
                        <motion.div
                          key={ptr.name}
                          layoutId={`ptr-${ptr.name}`}
                          transition={SPRING_SLIDE}
                          className="flex flex-col items-center"
                        >
                          <span
                            className="h-1.5 w-[2px]"
                            style={{ backgroundColor: ps.border }}
                            aria-hidden="true"
                          />
                          <span
                            className="rounded-[7px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold leading-tight sm:text-[11px]"
                            style={{
                              backgroundColor: ps.bg,
                              borderColor: ps.border,
                              color: ps.text,
                            }}
                          >
                            {ptr.name}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {rightOutPointers.length > 0 && (
              <div className="flex shrink-0 flex-col gap-1">
                {rightOutPointers.map((ptr) => {
                  const ps = POINTER_STYLES[ptr.role];
                  return (
                    <motion.span
                      key={ptr.name}
                      layoutId={`ptr-${ptr.name}`}
                      transition={SPRING_SLIDE}
                      className="rounded-[8px] border px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                      style={{ backgroundColor: ps.bg, borderColor: ps.border, color: ps.text }}
                    >
                      {ptr.name}={ptr.index}
                    </motion.span>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
