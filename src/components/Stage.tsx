import type { AlgorithmDefinition, StepSnapshot } from '../types/algorithm';
import { OP_META } from '../utils/motion';
import { ArrayBarsDiagram } from './diagrams/ArrayBarsDiagram';
import { GraphGCDiagram } from './diagrams/GraphGCDiagram';
import { LinkedListDiagram } from './diagrams/LinkedListDiagram';
import { MultiArrayDiagram } from './diagrams/MultiArrayDiagram';
import { QueueDiagram } from './diagrams/QueueDiagram';
import { StackExpressionDiagram } from './diagrams/StackExpressionDiagram';
import { TreeCallDiagram } from './diagrams/TreeCallDiagram';

export interface StageProps {
  algorithm: AlgorithmDefinition;
  activePresetId: string;
  onSelectPreset: (presetId: string) => void;
  step: StepSnapshot;
  totalSteps: number;
}

export function Stage({
  algorithm,
  activePresetId,
  onSelectPreset,
  step,
  totalSteps,
}: StageProps) {
  const opMeta = OP_META[step.op];

  const renderDiagram = () => {
    switch (step.visual.type) {
      case 'array-bars':
        return <ArrayBarsDiagram visual={step.visual} />;
      case 'multi-array':
        return <MultiArrayDiagram visual={step.visual} />;
      case 'linked-list':
        return <LinkedListDiagram visual={step.visual} />;
      case 'stack-expr':
        return <StackExpressionDiagram visual={step.visual} />;
      case 'queue':
        return <QueueDiagram visual={step.visual} />;
      case 'tree-call':
        return <TreeCallDiagram visual={step.visual} />;
      case 'graph-gc':
        return <GraphGCDiagram visual={step.visual} />;
    }
  };

  return (
    <section
      id="main-stage"
      aria-label="Algorithm visualization stage"
      className="flex flex-col justify-between overflow-hidden rounded-[20px] border border-[#1b1b1d] bg-[#070708]"
    >
      {/* Top header: Title + Source + Presets + Accessible Legend */}
      <div className="flex flex-col gap-2 border-b border-[#1b1b1d] px-3 py-2 sm:gap-3 sm:px-6 sm:py-3.5">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="font-display text-base font-semibold tracking-[-0.025em] text-[#ededed] sm:text-xl">
              {algorithm.name}
            </h1>
            <span className="hidden font-mono text-xs text-[#8b8b93] sm:inline">
              {algorithm.sourceRef}
            </span>
          </div>

          {algorithm.presets.length > 1 && (
            <div
              role="group"
              aria-label="Example presets"
              className="no-scrollbar flex flex-nowrap gap-1.5 overflow-x-auto sm:flex-wrap sm:overflow-visible"
            >
              {algorithm.presets.map((preset) => {
                const selected = preset.id === activePresetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => onSelectPreset(preset.id)}
                    aria-pressed={selected}
                    className={`min-h-[44px] shrink-0 rounded-[12px] border px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                      selected
                        ? 'border-[#ededed] bg-[#16161b] text-[#ededed]'
                        : 'border-[#1b1b1d] bg-[#0d0d10] text-[#a1a1aa] hover:border-[#2c2c31] hover:text-[#ededed]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Shape + Color state legend — hidden on mobile */}
        <div className="hidden sm:flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#a1a1aa]">
          <span className="inline-flex items-center gap-1.5">
            <span className="text-[#38d9ff]" aria-hidden="true">◇</span>
            Check / Compare
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-[#ff5a1f]" aria-hidden="true">⇄</span>
            Swap / Mutate
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-[#5cffb1]" aria-hidden="true">✓</span>
            Settled
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="text-[#ffffff]" aria-hidden="true">◆</span>
            Pivot / Root
          </span>
        </div>
      </div>

      {/* Center Canvas */}
      <div className="flex min-h-[170px] flex-1 items-center justify-center px-2.5 py-2.5 sm:min-h-[230px] sm:px-6 sm:py-5">
        {renderDiagram()}
      </div>

      {/* Bottom: Large Step Counter + Operation Badge + One-Sentence Explanation */}
      <div className="flex flex-col gap-1.5 border-t border-[#1b1b1d] bg-[#070708] px-3 py-2.5 sm:gap-2.5 sm:px-6 sm:py-4">
        <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-bold tracking-[-0.03em] text-[#ededed] tabular-nums sm:text-3xl">
              Step {String(step.stepIndex + 1).padStart(2, '0')}
            </span>
            <span className="font-mono text-xs text-[#8b8b93] tabular-nums sm:text-sm">
              / {String(totalSteps).padStart(2, '0')}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1.5 rounded-[12px] border px-2.5 py-0.5 font-mono text-[11px] font-semibold sm:px-3 sm:py-1 sm:text-xs"
            style={{
              backgroundColor: opMeta.bgSolid,
              borderColor: opMeta.borderSolid,
              color: opMeta.color,
            }}
          >
            <span aria-hidden="true">{opMeta.symbol}</span>
            <span>{opMeta.label}</span>
          </span>
        </div>

        <p
          aria-live="polite"
          className="text-sm leading-relaxed text-[#ededed] sm:text-base"
        >
          {step.explanation}
        </p>
      </div>
    </section>
  );
}
