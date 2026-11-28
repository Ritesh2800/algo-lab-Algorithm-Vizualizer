import type { GraphGCVisual } from '../../types/algorithm';

export interface GraphGCDiagramProps {
  visual: GraphGCVisual;
}

export function GraphGCDiagram({ visual }: GraphGCDiagramProps) {
  const { objects, edges, rootTargetId, freeList, phaseLabel } = visual;
  const objMap = new Map(objects.map((o) => [o.id, o]));
  const rootTarget = rootTargetId ? objMap.get(rootTargetId) : null;

  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
        <span className="rounded-[8px] border border-[#2c2c31] bg-[#0e0e12] px-2.5 py-1 text-[#ededed]">
          Phase: {phaseLabel}
        </span>
        <span className="text-[#8b8b93]">
          Free pool: {freeList.length === 0 ? 'none' : freeList.join(', ')}
        </span>
      </div>

      <div className="overflow-x-auto rounded-[12px] border border-[#1b1b1d] bg-[#0a0a0d] p-2">
        <svg
          viewBox="0 0 540 230"
          className="mx-auto block h-auto min-w-[440px] max-w-full"
          role="img"
          aria-label="Heap object graph for garbage collection"
        >
          <defs>
            <marker
              id="gc-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#8b8b93" />
            </marker>
            <marker
              id="gc-arrow-active"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#38d9ff" />
            </marker>
          </defs>

          {/* Root pointer box */}
          <rect
            x="16"
            y="42"
            width="62"
            height="36"
            rx="8"
            fill="#141418"
            stroke="#ffffff"
            strokeWidth="2"
          />
          <text
            x="47"
            y="64"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="12"
            fontWeight="600"
            fontFamily="JetBrains Mono, monospace"
          >
            root
          </text>

          {rootTarget && (
            <line
              x1="78"
              y1="60"
              x2={rootTarget.x - 52}
              y2={rootTarget.y}
              stroke="#38d9ff"
              strokeWidth="2"
              markerEnd="url(#gc-arrow-active)"
            />
          )}

          {/* Pointer edges between heap objects */}
          {edges.map((edge, idx) => {
            const from = objMap.get(edge.from);
            const to = objMap.get(edge.to);
            if (!from || !to) return null;

            const dx = to.x - from.x;
            const dy = to.y - from.y;
            const len = Math.hypot(dx, dy) || 1;
            const sx = from.x + (dx / len) * 52;
            const sy = from.y + (dy / len) * 26;
            const ex = to.x - (dx / len) * 54;
            const ey = to.y - (dy / len) * 26;

            return (
              <line
                key={idx}
                x1={sx}
                y1={sy}
                x2={ex}
                y2={ey}
                stroke={edge.broken ? '#ff5a1f' : edge.active ? '#38d9ff' : '#4a4a52'}
                strokeWidth={edge.active ? '2.2' : '1.75'}
                strokeDasharray={edge.broken ? '5 4' : undefined}
                markerEnd={edge.active ? 'url(#gc-arrow-active)' : 'url(#gc-arrow)'}
              />
            );
          })}

          {/* Heap Object Nodes */}
          {objects.map((obj) => {
            const stroke = obj.freed
              ? '#27272c'
              : obj.state === 'compare'
                ? '#38d9ff'
                : obj.state === 'swap' || obj.state === 'orphaned'
                  ? '#ff5a1f'
                  : obj.marked || obj.state === 'settled'
                    ? '#5cffb1'
                    : '#2c2c31';
            const fill = obj.freed
              ? '#08080a'
              : obj.state === 'compare'
                ? '#081f28'
                : obj.state === 'swap' || obj.state === 'orphaned'
                  ? '#261007'
                  : obj.marked || obj.state === 'settled'
                    ? '#072417'
                    : '#101014';
            const statusText = obj.freed
              ? '× freed'
              : obj.state === 'orphaned'
                ? '! leaked'
                : obj.marked
                  ? '✓ marked=true'
                  : '○ marked=false';

            return (
              <g key={obj.id} opacity={obj.freed ? 0.45 : 1}>
                <rect
                  x={obj.x - 50}
                  y={obj.y - 25}
                  width="100"
                  height="50"
                  rx="8"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="2"
                  strokeDasharray={obj.freed || obj.state === 'orphaned' ? '4 3' : undefined}
                />
                <text
                  x={obj.x}
                  y={obj.y - 5}
                  textAnchor="middle"
                  fill="#ededed"
                  fontSize="11.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {obj.label} ({obj.addr})
                </text>
                <text
                  x={obj.x}
                  y={obj.y + 13}
                  textAnchor="middle"
                  fill={obj.marked ? '#5cffb1' : obj.state === 'orphaned' ? '#ff5a1f' : '#a1a1aa'}
                  fontSize="9.5"
                  fontFamily="JetBrains Mono, monospace"
                >
                  {statusText}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
