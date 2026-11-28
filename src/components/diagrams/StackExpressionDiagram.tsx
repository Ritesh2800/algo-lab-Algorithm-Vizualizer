import { motion } from 'motion/react';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import type { StackExprVisual } from '../../types/algorithm';
import { ELEMENT_STYLES, POINTER_STYLES, SPRING_SLIDE } from '../../utils/motion';

export interface StackExpressionDiagramProps {
  visual: StackExprVisual;
}

export function StackExpressionDiagram({ visual }: StackExpressionDiagramProps) {
  const {
    tokens,
    tokenIndex,
    scanDir = 'ltr',
    stackTitle = 'Stack',
    stackSlots,
    topIndex,
    maxSize,
    outputTokens,
    outputLabel = 'Output',
    auxBadges,
    aluBox,
    statusBanner,
  } = visual;

  const displaySlots = [...stackSlots].reverse();

  return (
    <div className="flex w-full flex-col gap-4">
      {/* Status banner (Overflow / Underflow / Balanced / Result) */}
      {statusBanner && (
        <div
          className="rounded-[12px] border px-3 py-2 font-mono text-xs font-medium"
          style={{
            borderColor:
              statusBanner.role === 'error' || statusBanner.role === 'swap'
                ? '#ff5a1f'
                : statusBanner.role === 'settled'
                  ? '#5cffb1'
                  : '#38d9ff',
            backgroundColor:
              statusBanner.role === 'error' || statusBanner.role === 'swap'
                ? '#261007'
                : statusBanner.role === 'settled'
                  ? '#072417'
                  : '#081f28',
            color:
              statusBanner.role === 'error' || statusBanner.role === 'swap'
                ? '#ff5a1f'
                : statusBanner.role === 'settled'
                  ? '#5cffb1'
                  : '#38d9ff',
          }}
        >
          {statusBanner.text}
        </div>
      )}

      {/* Input token tape */}
      {tokens && tokens.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between font-mono text-xs text-[#a1a1aa]">
            <span className="inline-flex items-center gap-1.5">
              Input scan
              {scanDir === 'rtl' ? (
                <span className="inline-flex items-center gap-1 text-[#38d9ff]">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> R→L
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#38d9ff]">
                  L→R <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              )}
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {tokens.map((tok, idx) => {
              const st = ELEMENT_STYLES[tok.state];
              const isCurrent = idx === tokenIndex;
              return (
                <div key={tok.id} className="flex flex-col items-center gap-0.5">
                  <div
                    className="flex min-h-[38px] min-w-[38px] items-center justify-center rounded-[8px] border-2 px-2 font-mono text-xs font-semibold sm:text-sm"
                    style={{
                      backgroundColor: st.bg,
                      borderColor: st.border,
                      color: st.text,
                    }}
                  >
                    {tok.text}
                  </div>
                  <span className="h-4 font-mono text-[10px] text-[#38d9ff]">
                    {isCurrent ? '▲' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Stack + Aux / ALU grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
        {/* Vertical Stack Tower */}
        <div className="flex flex-col gap-2 sm:col-span-6">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="font-semibold text-[#ededed]">{stackTitle}</span>
            <span className="text-[#8b8b93]">
              top = {topIndex}
              {maxSize !== undefined ? ` / max ${maxSize - 1}` : ''}
            </span>
          </div>

          <div className="flex flex-col gap-1.5 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-2.5">
            {displaySlots.length === 0 ? (
              <div className="flex h-16 items-center justify-center font-mono text-xs text-[#8b8b93]">
                empty (top = {topIndex})
              </div>
            ) : (
              displaySlots.map((slot) => {
                const st = ELEMENT_STYLES[slot.state];
                const isEmptySlot = slot.value === '';
                return (
                  <motion.div
                    key={slot.id}
                    layout
                    transition={SPRING_SLIDE}
                    className="flex min-h-[36px] items-center justify-between gap-2 rounded-[8px] border-2 px-3 py-1 font-mono text-xs"
                    style={{
                      backgroundColor: isEmptySlot ? '#08080a' : st.bg,
                      borderColor: isEmptySlot ? '#1b1b1d' : st.border,
                      borderStyle: isEmptySlot ? 'dashed' : 'solid',
                      color: isEmptySlot ? '#8b8b93' : st.text,
                    }}
                  >
                    <span className="text-[11px] text-[#8b8b93]">{slot.indexLabel}</span>
                    <span className="font-semibold">{isEmptySlot ? '—' : slot.value}</span>
                    <span className="text-[10px] font-semibold">
                      {slot.indexLabel === String(topIndex) ||
                      (slot.indexLabel === 'top' && !isEmptySlot)
                        ? '← top'
                        : st.glyph}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: Aux Badges, ALU Evaluation Box, Output Tape */}
        <div className="flex flex-col justify-between gap-3 sm:col-span-6">
          {auxBadges && auxBadges.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {auxBadges.map((b, i) => {
                const ps = POINTER_STYLES[b.role ?? 'neutral'];
                return (
                  <div
                    key={i}
                    className="flex items-center gap-2 rounded-[8px] border px-2.5 py-1.5 font-mono text-xs"
                    style={{ backgroundColor: ps.bg, borderColor: ps.border, color: ps.text }}
                  >
                    <span className="opacity-80">{b.label}:</span>
                    <span className="font-semibold">{b.value}</span>
                  </div>
                );
              })}
            </div>
          )}

          {aluBox && (
            <div className="flex flex-col gap-1.5 rounded-[12px] border border-[#ff5a1f] bg-[#22100a] p-3 font-mono">
              <span className="text-[10px] uppercase tracking-wider text-[#ff5a1f]">
                Operation Apply
              </span>
              <div className="flex items-center gap-2 text-sm font-semibold text-[#ededed]">
                <span>{aluBox.left}</span>
                <span className="text-[#ff5a1f]">{aluBox.op}</span>
                <span>{aluBox.right}</span>
                <span className="text-[#8b8b93]">=</span>
                <span className="text-[#5cffb1]">{aluBox.result}</span>
              </div>
            </div>
          )}

          {outputTokens !== undefined && (
            <div className="flex flex-col gap-1.5 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-3">
              <span className="font-mono text-xs font-semibold text-[#a1a1aa]">
                {outputLabel}
              </span>
              <div className="flex min-h-[36px] flex-wrap items-center gap-1.5 font-mono text-sm font-semibold text-[#5cffb1]">
                {outputTokens.length === 0 ? (
                  <span className="text-xs font-normal text-[#8b8b93]">(empty)</span>
                ) : (
                  outputTokens.map((t, i) => (
                    <span
                      key={i}
                      className="rounded-[6px] border border-[#242429] bg-[#121216] px-2 py-0.5 text-[#ededed]"
                    >
                      {t}
                    </span>
                  ))
                )}
              </div>
            </div>
          )}

          {!aluBox && outputTokens === undefined && (
            <div className="flex items-center gap-2 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-3 font-mono text-xs text-[#a1a1aa]">
              <ArrowDown className="h-4 w-4 text-[#38d9ff]" aria-hidden="true" />
              <span>LIFO: push &amp; pop operate strictly at top</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
