import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import type { StepSnapshot } from '../types/algorithm';
import { StepTrace } from './StepTrace';

export type PlaybackSpeed = 0.5 | 1 | 1.5 | 2;

export interface StepControlsProps {
  steps: StepSnapshot[];
  currentStepIndex: number;
  isPlaying: boolean;
  speed: PlaybackSpeed;
  onReset: () => void;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onChangeSpeed: (speed: PlaybackSpeed) => void;
  onSelectStep: (index: number) => void;
}

const SPEED_OPTIONS: PlaybackSpeed[] = [0.5, 1, 1.5, 2];

export function StepControls({
  steps,
  currentStepIndex,
  isPlaying,
  speed,
  onReset,
  onPrev,
  onNext,
  onTogglePlay,
  onChangeSpeed,
  onSelectStep,
}: StepControlsProps) {
  const atStart = currentStepIndex <= 0;
  const atEnd = currentStepIndex >= steps.length - 1;

  return (
    <footer
      aria-label="Playback and step controls"
      className="sticky bottom-0 z-30 mx-auto w-full max-w-[1440px] bg-black px-3 pt-1 pb-2 sm:px-6 sm:pb-3 lg:static lg:bg-transparent lg:px-8 lg:pt-0 lg:pb-6"
    >
      <div className="flex flex-col gap-2 rounded-[20px] border border-[#1b1b1d] bg-[#070708] p-2 sm:gap-3 sm:p-4">
        {/* StepTrace — hidden on small screens to save vertical space */}
        <div className="hidden sm:block">
          <StepTrace
            steps={steps}
            currentStepIndex={currentStepIndex}
            onSelectStep={onSelectStep}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Primary and stepping transport controls */}
          <div className="flex w-full items-center gap-1.5 sm:w-auto sm:gap-2">
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset to first step"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[12px] border border-[#1b1b1d] bg-[#0e0e11] px-2 py-2 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:border-[#2c2c31] hover:bg-[#16161b] active:scale-[0.97] sm:px-3.5"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={onPrev}
              disabled={atStart}
              aria-label="Previous step"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[12px] border border-[#1b1b1d] bg-[#0e0e11] px-2.5 py-2 text-sm font-medium text-[#ededed] transition-colors duration-150 hover:border-[#2c2c31] hover:bg-[#16161b] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 sm:px-3.5"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Back</span>
            </button>

            <button
              type="button"
              onClick={onNext}
              disabled={atEnd}
              aria-label="Next step"
              className="inline-flex min-h-[44px] min-w-[44px] flex-1 items-center justify-center gap-1.5 rounded-[12px] bg-[#ff5a1f] px-4 py-2 text-sm font-semibold text-black transition-colors duration-150 hover:bg-[#ff7340] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-45 sm:flex-initial sm:px-5"
            >
              <span>Next step</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? 'Pause auto play' : 'Start auto play'}
              className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-[12px] border px-2.5 py-2 text-sm font-medium transition-colors duration-150 active:scale-[0.97] sm:px-3.5 ${
                isPlaying
                  ? 'border-[#38d9ff] bg-[#081f28] text-[#38d9ff]'
                  : 'border-[#1b1b1d] bg-[#0e0e11] text-[#ededed] hover:border-[#2c2c31] hover:bg-[#16161b]'
              }`}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{isPlaying ? 'Pause' : 'Auto play'}</span>
            </button>
          </div>

          {/* Speed selector + keyboard hint */}
          <div className="hidden sm:flex items-center gap-3">
            <span className="hidden font-mono text-xs text-[#8b8b93] xl:inline">
              ← / → step · Space play
            </span>

            <div
              role="group"
              aria-label="Auto play speed"
              className="inline-flex items-center rounded-[12px] border border-[#1b1b1d] bg-[#0b0b0d] p-0.5"
            >
              {SPEED_OPTIONS.map((spd) => {
                const active = spd === speed;
                return (
                  <button
                    key={spd}
                    type="button"
                    onClick={() => onChangeSpeed(spd)}
                    aria-pressed={active}
                    aria-label={`Playback speed ${spd}x`}
                    className={`min-h-[40px] min-w-[44px] rounded-[10px] px-2.5 font-mono text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                      active
                        ? 'border border-[#2c2c31] bg-[#16161b] text-[#ededed]'
                        : 'text-[#a1a1aa] hover:text-[#ededed]'
                    }`}
                  >
                    {spd}x
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
