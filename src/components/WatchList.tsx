import type { StepSnapshot } from '../types/algorithm';

export interface WatchListProps {
  watch: StepSnapshot['watch'];
  prevWatch?: StepSnapshot['watch'];
}

export function WatchList({ watch, prevWatch }: WatchListProps) {
  const entries = Object.entries(watch);

  return (
    <section
      aria-label="Live variable watch"
      className="border-t border-[#1b1b1d] bg-[#070708] px-4 py-3.5 sm:px-5"
    >
      <div className="mb-2.5 flex items-center justify-between">
        <h3 className="font-display text-xs font-semibold tracking-[0.04em] text-[#a1a1aa] uppercase">
          Watch
        </h3>
        <span className="font-mono text-[11px] text-[#8b8b93]">
          {entries.length} {entries.length === 1 ? 'var' : 'vars'}
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="font-mono text-xs text-[#8b8b93]">No active variables</p>
      ) : (
        <dl className="flex flex-wrap gap-2">
          {entries.map(([key, value]) => {
            const changed = prevWatch !== undefined && prevWatch[key] !== value;
            const valStr = String(value);
            return (
              <div
                key={key}
                title={`${key} = ${valStr}`}
                className={`flex max-w-full items-center gap-2 rounded-[10px] border px-2.5 py-1.5 transition-colors duration-200 ${
                  changed
                    ? 'border-[#38d9ff] bg-[#081f28]'
                    : 'border-[#1b1b1d] bg-[#0b0b0d]'
                }`}
              >
                <dt className="shrink-0 font-mono text-[11px] text-[#a1a1aa]">{key}:</dt>
                <dd
                  className={`min-w-0 truncate font-mono text-xs font-semibold tabular-nums ${
                    changed ? 'text-[#38d9ff]' : 'text-[#ededed]'
                  }`}
                >
                  {valStr}
                </dd>
              </div>
            );
          })}
        </dl>
      )}
    </section>
  );
}
