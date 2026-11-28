import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import type { QueueVisual } from '../../types/algorithm';
import { ELEMENT_STYLES, SPRING_SLIDE } from '../../utils/motion';
import { LinkedListDiagram } from './LinkedListDiagram';

export interface QueueDiagramProps {
  visual: QueueVisual;
}

export function QueueDiagram({ visual }: QueueDiagramProps) {
  const { variant, slots, front = -1, rear = -1, dequeItems, linkedChain, jobLanes, statusBanner } =
    visual;

  return (
    <div className="flex w-full flex-col gap-4">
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

      {/* Linear Queue */}
      {variant === 'linear' && slots && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2 font-mono text-xs">
            <span className="rounded-[8px] border border-[#38d9ff] bg-[#081f28] px-2 py-0.5 text-[#38d9ff]">
              front = {front}
            </span>
            <span className="rounded-[8px] border border-[#ff5a1f] bg-[#261007] px-2 py-0.5 text-[#ff5a1f]">
              rear = {rear}
            </span>
          </div>

          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${slots.length}, minmax(0, 1fr))` }}>
            {slots.map((slot) => {
              const isWasted = slot.state === 'wasted';
              const style =
                slot.state === 'compare' || slot.state === 'swap' || slot.state === 'settled'
                  ? ELEMENT_STYLES[slot.state]
                  : ELEMENT_STYLES.default;
              return (
                <div key={slot.index} className="flex flex-col items-center gap-1">
                  <div className="flex min-h-[24px] flex-wrap items-center justify-center gap-1 font-mono text-[10px]">
                    {front === slot.index && (
                      <span className="rounded-[5px] border border-[#38d9ff] bg-[#081f28] px-1 text-[#38d9ff]">
                        front
                      </span>
                    )}
                    {rear === slot.index && (
                      <span className="rounded-[5px] border border-[#ff5a1f] bg-[#261007] px-1 text-[#ff5a1f]">
                        rear
                      </span>
                    )}
                  </div>

                  <div
                    className="flex h-14 w-full flex-col items-center justify-center rounded-[8px] border-2 font-mono text-sm font-semibold tabular-nums"
                    style={{
                      backgroundColor: isWasted ? '#09090b' : style.bg,
                      borderColor: isWasted ? '#27272c' : style.border,
                      borderStyle: isWasted || slot.value === null ? 'dashed' : 'solid',
                      color: isWasted ? '#8b8b93' : style.text,
                    }}
                  >
                    <span>{slot.value ?? (isWasted ? 'freed' : '—')}</span>
                  </div>

                  <span className="font-mono text-[11px] text-[#8b8b93]">{slot.index}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Circular Queue (SVG Ring + Linear cells) */}
      {variant === 'circular' && slots && (
        <div className="grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
          <div className="flex justify-center sm:col-span-5">
            <svg
              viewBox="0 0 240 240"
              className="h-52 w-52"
              role="img"
              aria-label={`Circular queue with ${slots.length} slots, front ${front}, rear ${rear}`}
            >
              <circle cx="120" cy="120" r="90" fill="none" stroke="#1b1b1d" strokeWidth="2" />
              {slots.map((slot, idx) => {
                const angle = (idx / slots.length) * Math.PI * 2 - Math.PI / 2;
                const cx = 120 + Math.cos(angle) * 76;
                const cy = 120 + Math.sin(angle) * 76;
                const labelX = 120 + Math.cos(angle) * 106;
                const labelY = 120 + Math.sin(angle) * 106;
                const isFront = idx === front;
                const isRear = idx === rear;
                const fill =
                  slot.state === 'swap'
                    ? '#261007'
                    : slot.state === 'compare'
                      ? '#081f28'
                      : slot.state === 'settled'
                        ? '#072417'
                        : isFront
                          ? '#141418'
                          : '#0e0e12';
                const stroke =
                  slot.state === 'swap'
                    ? '#ff5a1f'
                    : slot.state === 'compare'
                      ? '#38d9ff'
                      : slot.state === 'settled'
                        ? '#5cffb1'
                        : isFront
                          ? '#38d9ff'
                          : isRear
                            ? '#ff5a1f'
                            : '#2c2c31';
                return (
                  <g key={slot.index}>
                    <rect
                      x={cx - 21}
                      y={cy - 17}
                      width="42"
                      height="34"
                      rx="8"
                      fill={fill}
                      stroke={stroke}
                      strokeWidth="2"
                      strokeDasharray={isFront ? '4 2' : undefined}
                    />
                    <text
                      x={cx}
                      y={cy + 4}
                      textAnchor="middle"
                      fill="#ededed"
                      fontSize="12"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {slot.value ?? (isFront ? 'F' : String(idx))}
                    </text>
                    <text
                      x={labelX}
                      y={labelY + 4}
                      textAnchor="middle"
                      fill={isFront ? '#38d9ff' : isRear ? '#ff5a1f' : '#8b8b93'}
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {isFront && isRear ? 'F,R' : isFront ? `F(${idx})` : isRear ? `R(${idx})` : idx}
                    </text>
                  </g>
                );
              })}
              <text
                x="120"
                y="116"
                textAnchor="middle"
                fill="#a1a1aa"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                mod {slots.length}
              </text>
              <text
                x="120"
                y="132"
                textAnchor="middle"
                fill="#8b8b93"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                n-1 max
              </text>
            </svg>
          </div>

          <div className="flex flex-col gap-2 sm:col-span-7">
            <span className="font-mono text-xs text-[#a1a1aa]">
              Backing array Q[0..{slots.length - 1}] (slot F kept unused)
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {slots.map((slot) => {
                const isFront = slot.index === front;
                const isRear = slot.index === rear;
                return (
                  <div
                    key={slot.index}
                    className="flex flex-col items-center rounded-[8px] border-2 p-2 font-mono"
                    style={{
                      borderColor: isFront ? '#38d9ff' : isRear ? '#ff5a1f' : '#242429',
                      backgroundColor: isFront ? '#081f28' : isRear ? '#261007' : '#0c0c0f',
                      borderStyle: isFront ? 'dashed' : 'solid',
                    }}
                  >
                    <span className="text-[10px] text-[#8b8b93]">[{slot.index}]</span>
                    <span className="mt-0.5 text-sm font-semibold text-[#ededed]">
                      {slot.value ?? '—'}
                    </span>
                    <span className="mt-0.5 text-[10px] text-[#a1a1aa]">
                      {isFront && isRear ? 'F,R' : isFront ? 'front' : isRear ? 'rear' : '·'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Linked Queue */}
      {variant === 'linked' && linkedChain && (
        <LinkedListDiagram
          visual={{
            type: 'linked-list',
            chains: [linkedChain],
          }}
        />
      )}

      {/* Double Ended Queue (Deque) */}
      {variant === 'deque' && dequeItems && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="rounded-[8px] border border-[#38d9ff] bg-[#081f28] px-2.5 py-1 text-[#38d9ff]">
              ← Front (pushFront / popFront)
            </span>
            <span className="rounded-[8px] border border-[#ff5a1f] bg-[#261007] px-2.5 py-1 text-[#ff5a1f]">
              (pushRear / popRear) Rear →
            </span>
          </div>

          <div className="flex min-h-[78px] flex-wrap items-center justify-center gap-2 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-3">
            {dequeItems.length === 0 ? (
              <span className="font-mono text-xs text-[#8b8b93]">Deque empty</span>
            ) : (
              dequeItems.map((item, idx) => {
                const st = ELEMENT_STYLES[item.state];
                return (
                  <motion.div
                    key={item.id}
                    layout
                    transition={SPRING_SLIDE}
                    className="flex min-w-[54px] flex-col items-center rounded-[8px] border-2 px-3 py-2 font-mono"
                    style={{ backgroundColor: st.bg, borderColor: st.border, color: st.text }}
                  >
                    <span className="text-sm font-semibold">{item.value}</span>
                    <span className="text-[10px] text-[#8b8b93]">
                      {idx === 0 && idx === dequeItems.length - 1
                        ? 'front, rear'
                        : idx === 0
                          ? 'front'
                          : idx === dequeItems.length - 1
                            ? 'rear'
                            : idx}
                    </span>
                  </motion.div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* OS Job Scheduling Queues */}
      {variant === 'job-scheduling' && jobLanes && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {jobLanes.map((lane, idx) => (
            <div
              key={lane.id}
              className={`flex flex-col gap-2 rounded-[12px] border-2 p-3 transition-colors duration-150 ${
                lane.active
                  ? 'border-[#38d9ff] bg-[#081f28]'
                  : 'border-[#1b1b1d] bg-[#0a0a0d]'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-[#ededed]">
                  {lane.title}
                </span>
                {idx < jobLanes.length - 1 && (
                  <ArrowRight className="h-3.5 w-3.5 text-[#8b8b93]" aria-hidden="true" />
                )}
              </div>
              <div className="flex min-h-[40px] flex-wrap items-center gap-1.5">
                {lane.items.length === 0 ? (
                  <span className="font-mono text-[11px] text-[#8b8b93]">empty</span>
                ) : (
                  lane.items.map((job) => {
                    const st = ELEMENT_STYLES[job.state];
                    return (
                      <motion.span
                        key={job.id}
                        layoutId={`job-${job.id}`}
                        transition={SPRING_SLIDE}
                        className="rounded-[8px] border-2 px-2.5 py-1 font-mono text-xs font-semibold"
                        style={{ backgroundColor: st.bg, borderColor: st.border, color: st.text }}
                      >
                        {job.name}
                      </motion.span>
                    );
                  })
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
