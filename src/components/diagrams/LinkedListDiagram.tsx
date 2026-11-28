import { motion } from 'motion/react';
import { ArrowLeftRight, ArrowRight, CornerDownLeft } from 'lucide-react';
import type { LinkedListVisual, LLNode } from '../../types/algorithm';
import { POINTER_STYLES, SPRING_SLIDE } from '../../utils/motion';

export interface LinkedListDiagramProps {
  visual: LinkedListVisual;
}

function getNodeColors(state: LLNode['state']) {
  switch (state) {
    case 'compare':
      return { bg: '#081f28', border: '#38d9ff', text: '#38d9ff', badge: '◇ check' };
    case 'swap':
      return { bg: '#261007', border: '#ff5a1f', text: '#ff5a1f', badge: '⇄ relink' };
    case 'settled':
      return { bg: '#072417', border: '#5cffb1', text: '#5cffb1', badge: '✓ done' };
    case 'new':
      return { bg: '#261007', border: '#ff5a1f', text: '#ededed', badge: '+ new' };
    case 'freed':
      return { bg: '#0a0a0c', border: '#2a2a2f', text: '#8b8b93', badge: '× freed' };
    case 'pivot':
      return { bg: '#1b1b20', border: '#ffffff', text: '#ffffff', badge: '◆ head' };
    default:
      return { bg: '#0d0d10', border: '#242429', text: '#ededed', badge: '' };
  }
}

export function LinkedListDiagram({ visual }: LinkedListDiagramProps) {
  const { chains, gllLevels, summaryText } = visual;

  return (
    <div className="flex w-full flex-col gap-5">
      {summaryText && (
        <div className="rounded-[12px] border border-[#1b1b1d] bg-[#0b0b0e] px-3 py-2 font-mono text-xs text-[#ededed]">
          {summaryText}
        </div>
      )}

      {chains.map((chain) => {
        const nullPtrs = chain.pointers.filter((p) => p.nodeId === null);

        return (
          <div key={chain.id} className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-sm font-semibold text-[#ededed]">
                  {chain.title}
                </span>
                {chain.subtitle && (
                  <span className="font-mono text-xs text-[#8b8b93]">{chain.subtitle}</span>
                )}
              </div>

              {chain.bypasses && chain.bypasses.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {chain.bypasses.map((bp, idx) => (
                    <span
                      key={idx}
                      className="rounded-[8px] border border-[#38d9ff] bg-[#081f28] px-2 py-0.5 font-mono text-[11px] text-[#38d9ff]"
                    >
                      bypass link: {bp.label ?? `${bp.fromNodeId} → ${bp.toNodeId ?? 'NULL'}`}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="w-full overflow-x-auto pb-2">
              <div className="inline-flex min-w-full items-center gap-1.5 px-1">
                {chain.nodes.map((node, idx) => {
                  const nc = getNodeColors(node.state);
                  const nodePtrs = chain.pointers.filter((p) => p.nodeId === node.id);
                  const isLast = idx === chain.nodes.length - 1;

                  return (
                    <div key={node.id} className="flex items-center gap-1.5">
                      <motion.div
                        layout
                        transition={SPRING_SLIDE}
                        className={`flex flex-col items-center gap-1 ${
                          node.deleted ? 'opacity-45' : 'opacity-100'
                        }`}
                      >
                        {/* Pointers pointing to this node */}
                        <div className="flex min-h-[28px] flex-wrap items-end justify-center gap-1">
                          {nodePtrs.map((ptr) => {
                            const ps = POINTER_STYLES[ptr.role];
                            return (
                              <motion.span
                                key={`${chain.id}-${ptr.name}`}
                                layoutId={`ll-${chain.id}-${ptr.name}`}
                                transition={SPRING_SLIDE}
                                className="rounded-[7px] border px-2 py-0.5 font-mono text-[11px] font-semibold"
                                style={{
                                  backgroundColor: ps.bg,
                                  borderColor: ps.border,
                                  color: ps.text,
                                }}
                              >
                                {ptr.name} ↓
                              </motion.span>
                            );
                          })}
                        </div>

                        {/* Position label (like pos 0, pos 1 in Image 2) */}
                        {node.posLabel && (
                          <span className="font-mono text-[10px] text-[#8b8b93]">
                            {node.posLabel}
                          </span>
                        )}

                        {/* Node compartments box */}
                        <div
                          className="flex overflow-hidden rounded-[8px] border-2 transition-colors duration-150"
                          style={{
                            backgroundColor: nc.bg,
                            borderColor: nc.border,
                            borderStyle: node.state === 'freed' || node.deleted ? 'dashed' : 'solid',
                          }}
                        >
                          {node.fields.map((field, fIdx) => (
                            <div
                              key={field.key}
                              className={`flex min-w-[48px] flex-col items-center justify-center px-2.5 py-1.5 ${
                                fIdx > 0 ? 'border-l border-[#242429]' : ''
                              }`}
                            >
                              <span className="font-mono text-[9px] tracking-wide text-[#8b8b93]">
                                {field.key}
                              </span>
                              <span
                                className="font-mono text-xs font-semibold tabular-nums sm:text-[13px]"
                                style={{ color: nc.text }}
                              >
                                {field.value}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Address & state label */}
                        <div className="flex items-center gap-1.5 font-mono text-[10px]">
                          <span className="text-[#8b8b93]">{node.addr}</span>
                          {nc.badge && (
                            <span style={{ color: nc.text }} className="font-semibold">
                              {nc.badge}
                            </span>
                          )}
                        </div>
                      </motion.div>

                      {/* Link connector to next node */}
                      {!isLast && (
                        <div className="flex flex-col items-center justify-center pt-5 text-[#a1a1aa]">
                          {chain.isDoubly ? (
                            <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* End marker: Circular return or NULL */}
                {chain.isCircular && chain.nodes.length > 0 && (
                  <div className="ml-1 flex items-center gap-1 rounded-[8px] border border-dashed border-[#38d9ff] bg-[#081f28] px-2 py-1 font-mono text-[11px] text-[#38d9ff]">
                    <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>back to H</span>
                  </div>
                )}

                {nullPtrs.length > 0 && (
                  <div className="ml-2 flex flex-col items-start gap-1 pt-4">
                    {nullPtrs.map((p) => (
                      <span
                        key={p.name}
                        className="rounded-[7px] border border-[#242429] bg-[#0d0d10] px-2 py-0.5 font-mono text-[10px] text-[#a1a1aa]"
                      >
                        {p.name} = NULL
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}

      {/* Generalized Linked List levels (PDF 1 §5.4) */}
      {gllLevels && gllLevels.length > 0 && (
        <div className="flex flex-col gap-3">
          {gllLevels.map((lvl, lvlIdx) => (
            <div
              key={lvl.id}
              style={{ marginLeft: `${lvlIdx * 20}px` }}
              className="flex flex-col gap-1.5 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-3"
            >
              <span className="font-mono text-[11px] font-semibold text-[#a1a1aa]">
                {lvl.title}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {lvl.nodes.map((gn, idx) => {
                  const st =
                    gn.state === 'compare'
                      ? '#38d9ff'
                      : gn.state === 'swap'
                        ? '#ff5a1f'
                        : gn.state === 'settled'
                          ? '#5cffb1'
                          : '#242429';
                  return (
                    <div key={gn.id} className="flex items-center gap-1.5">
                      <div
                        className="flex overflow-hidden rounded-[8px] border-2 bg-[#0e0e12] font-mono text-xs"
                        style={{ borderColor: st }}
                      >
                        <div className="flex flex-col items-center px-2 py-1">
                          <span className="text-[9px] text-[#8b8b93]">flag</span>
                          <span className="font-semibold text-[#ededed]">{gn.flag}</span>
                        </div>
                        <div className="flex flex-col items-center border-l border-[#242429] px-2 py-1">
                          <span className="text-[9px] text-[#8b8b93]">
                            {gn.flag === 0 ? 'var' : gn.flag === 1 ? 'down' : 'coef'}
                          </span>
                          <span className="font-semibold text-[#38d9ff]">{gn.valOrPtr}</span>
                        </div>
                        <div className="flex flex-col items-center border-l border-[#242429] px-2 py-1">
                          <span className="text-[9px] text-[#8b8b93]">exp</span>
                          <span className="font-semibold text-[#ededed]">{gn.exp}</span>
                        </div>
                        <div className="flex flex-col items-center border-l border-[#242429] px-2 py-1">
                          <span className="text-[9px] text-[#8b8b93]">link</span>
                          <span className="text-[#a1a1aa]">{gn.linkLabel}</span>
                        </div>
                      </div>
                      {idx < lvl.nodes.length - 1 && (
                        <ArrowRight className="h-3.5 w-3.5 text-[#8b8b93]" aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
