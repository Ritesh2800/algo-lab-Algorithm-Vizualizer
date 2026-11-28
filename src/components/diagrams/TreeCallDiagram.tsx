import { motion } from 'motion/react';
import type { TreeCallVisual, TreeVisualNode } from '../../types/algorithm';
import { ELEMENT_STYLES, SPRING_SLIDE } from '../../utils/motion';
import { ArrayBarsDiagram } from './ArrayBarsDiagram';

export interface TreeCallDiagramProps {
  visual: TreeCallVisual;
}

interface PositionedNode {
  node: TreeVisualNode;
  x: number;
  y: number;
}

function layoutTree(nodes: TreeVisualNode[]): { positioned: PositionedNode[]; width: number; height: number } {
  const childrenMap = new Map<string | null, TreeVisualNode[]>();
  for (const n of nodes) {
    const arr = childrenMap.get(n.parentId) ?? [];
    arr.push(n);
    childrenMap.set(n.parentId, arr);
  }

  let leafCounter = 0;
  const xMap = new Map<string, number>();
  const depthMap = new Map<string, number>();

  function dfs(id: string, depth: number): number {
    depthMap.set(id, depth);
    const kids = childrenMap.get(id) ?? [];
    if (kids.length === 0) {
      const x = leafCounter * 96 + 56;
      leafCounter += 1;
      xMap.set(id, x);
      return x;
    }
    const xs = kids.map((k) => dfs(k.id, depth + 1));
    const mid = (xs[0] + xs[xs.length - 1]) / 2;
    xMap.set(id, mid);
    return mid;
  }

  const roots = childrenMap.get(null) ?? [];
  for (const r of roots) {
    dfs(r.id, 0);
  }

  const maxDepth = Math.max(0, ...Array.from(depthMap.values()));
  const width = Math.max(320, leafCounter * 96 + 24);
  const height = Math.max(160, (maxDepth + 1) * 68 + 20);

  const positioned = nodes.map((node) => ({
    node,
    x: xMap.get(node.id) ?? 60,
    y: (depthMap.get(node.id) ?? 0) * 68 + 34,
  }));

  return { positioned, width, height };
}

export function TreeCallDiagram({ visual }: TreeCallDiagramProps) {
  const { frames, treeNodes, arrayPreview, arrayPointers, arrayBrackets } = visual;

  const treeLayout = treeNodes && treeNodes.length > 0 ? layoutTree(treeNodes) : null;
  const posById = new Map<string, PositionedNode>();
  if (treeLayout) {
    for (const p of treeLayout.positioned) {
      posById.set(p.node.id, p);
    }
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {/* Call Stack Frames */}
        <div
          className={`flex flex-col gap-2 ${
            treeLayout ? 'lg:col-span-5' : 'lg:col-span-12'
          }`}
        >
          <div className="flex items-center justify-between font-mono text-xs">
            <span className="font-semibold text-[#ededed]">Call Stack Frames</span>
            <span className="text-[#8b8b93]">depth = {frames.length}</span>
          </div>

          <div className="flex flex-col-reverse gap-1.5 rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-2.5">
            {frames.map((frame) => {
              const border =
                frame.state === 'active'
                  ? '#38d9ff'
                  : frame.state === 'returning'
                    ? '#5cffb1'
                    : frame.state === 'base'
                      ? '#ff5a1f'
                      : '#242429';
              const bg =
                frame.state === 'active'
                  ? '#081f28'
                  : frame.state === 'returning'
                    ? '#072417'
                    : frame.state === 'base'
                      ? '#261007'
                      : '#0e0e12';
              return (
                <motion.div
                  key={frame.id}
                  layout
                  transition={SPRING_SLIDE}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[8px] border-2 px-3 py-2 font-mono text-xs"
                  style={{ borderColor: border, backgroundColor: bg }}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#ededed]">{frame.label}</span>
                    <span className="text-[#a1a1aa]">({frame.argText})</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {frame.waitingText && (
                      <span className="text-[11px] text-[#8b8b93]">{frame.waitingText}</span>
                    )}
                    {frame.returnValue !== undefined && (
                      <span className="rounded-[6px] border border-[#5cffb1] bg-[#072417] px-1.5 py-0.5 font-semibold text-[#5cffb1]">
                        → {frame.returnValue}
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* SVG Recursion / Divide & Conquer Tree */}
        {treeLayout && (
          <div className="flex flex-col gap-2 lg:col-span-7">
            <span className="font-mono text-xs font-semibold text-[#ededed]">
              Call / Divide Tree
            </span>
            <div className="overflow-x-auto rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-2">
              <svg
                viewBox={`0 0 ${treeLayout.width} ${treeLayout.height}`}
                className="mx-auto block h-auto min-w-[300px] max-w-full"
                style={{ maxHeight: '260px' }}
                role="img"
                aria-label="Recursion tree diagram"
              >
                {treeLayout.positioned.map(({ node, x, y }) => {
                  if (!node.parentId) return null;
                  const parent = posById.get(node.parentId);
                  if (!parent) return null;
                  return (
                    <line
                      key={`edge-${parent.node.id}-${node.id}`}
                      x1={parent.x}
                      y1={parent.y + 18}
                      x2={x}
                      y2={y - 18}
                      stroke="#2c2c31"
                      strokeWidth="1.75"
                    />
                  );
                })}

                {treeLayout.positioned.map(({ node, x, y }) => {
                  const st = ELEMENT_STYLES[node.state];
                  return (
                    <g key={node.id}>
                      <rect
                        x={x - 42}
                        y={y - 18}
                        width="84"
                        height="36"
                        rx="8"
                        fill={st.bg}
                        stroke={st.border}
                        strokeWidth="2"
                      />
                      <text
                        x={x}
                        y={node.sublabel ? y - 2 : y + 4}
                        textAnchor="middle"
                        fill={st.text}
                        fontSize="11"
                        fontWeight="600"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {node.label}
                      </text>
                      {node.sublabel && (
                        <text
                          x={x}
                          y={y + 11}
                          textAnchor="middle"
                          fill="#a1a1aa"
                          fontSize="9.5"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {node.sublabel}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>
        )}
      </div>

      {/* Synced array bars preview (for MergeSort) */}
      {arrayPreview && (
        <div className="border-t border-[#1b1b1d] pt-3">
          <ArrayBarsDiagram
            visual={{
              type: 'array-bars',
              items: arrayPreview,
              pointers: arrayPointers ?? [],
              brackets: arrayBrackets,
            }}
          />
        </div>
      )}
    </div>
  );
}
