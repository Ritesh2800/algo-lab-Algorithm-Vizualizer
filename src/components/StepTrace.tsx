import { useRef } from 'react';
import type { StepSnapshot } from '../types/algorithm';
import { OP_META } from '../utils/motion';

export interface StepTraceProps {
  steps: StepSnapshot[];
  currentStepIndex: number;
  onSelectStep: (index: number) => void;
}

export function StepTrace({ steps, currentStepIndex, onSelectStep }: StepTraceProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const jumpFromPointer = (clientX: number) => {
    const el = trackRef.current;
    if (!el || steps.length === 0) return;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(0.9999, (clientX - rect.left) / Math.max(1, rect.width)));
    const nextIdx = Math.floor(ratio * steps.length);
    onSelectStep(nextIdx);
  };

  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className="hidden items-center justify-between font-mono text-[11px] text-[#8b8b93] sm:flex">
        <span>Step trace</span>
        <div className="flex flex-wrap items-center gap-3">
          {(Object.keys(OP_META) as (keyof typeof OP_META)[]).map((opKey) => (
            <span key={opKey} className="inline-flex items-center gap-1">
              <span style={{ color: OP_META[opKey].color }} aria-hidden="true">
                {OP_META[opKey].symbol}
              </span>
              <span className="text-[#a1a1aa]">{OP_META[opKey].label}</span>
            </span>
          ))}
        </div>
      </div>

      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="Step timeline trace"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={currentStepIndex + 1}
        aria-valuetext={`Step ${currentStepIndex + 1} of ${steps.length}: ${steps[currentStepIndex]?.explanation ?? ''}`}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onSelectStep(Math.min(steps.length - 1, currentStepIndex + 1));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onSelectStep(Math.max(0, currentStepIndex - 1));
          } else if (e.key === 'Home') {
            e.preventDefault();
            onSelectStep(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            onSelectStep(steps.length - 1);
          }
        }}
        onPointerDown={(e) => {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          jumpFromPointer(e.clientX);
        }}
        onPointerMove={(e) => {
          if (draggingRef.current) {
            jumpFromPointer(e.clientX);
          }
        }}
        onPointerUp={() => {
          draggingRef.current = false;
        }}
        onPointerCancel={() => {
          draggingRef.current = false;
        }}
        className="flex min-h-[44px] w-full cursor-pointer items-center gap-[2px] rounded-[12px] border border-[#1b1b1d] bg-[#0b0b0d] px-2 py-1 select-none"
      >
        {steps.map((s, idx) => {
          const isCurrent = idx === currentStepIndex;
          const isPast = idx < currentStepIndex;
          const meta = OP_META[s.op];
          return (
            <button
              key={s.stepIndex}
              type="button"
              tabIndex={-1}
              aria-label={`Jump to step ${idx + 1}: ${meta.label}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectStep(idx);
              }}
              className="group relative flex h-8 flex-1 items-center justify-center rounded-[4px] p-0"
            >
              <span
                className="w-full rounded-[3px] transition-all duration-150"
                style={{
                  height: isCurrent ? '24px' : isPast ? '14px' : '10px',
                  backgroundColor: meta.color,
                  opacity: isCurrent ? 1 : isPast ? 0.72 : 0.34,
                  outline: isCurrent ? '2px solid #ededed' : 'none',
                  outlineOffset: isCurrent ? '1px' : undefined,
                }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
