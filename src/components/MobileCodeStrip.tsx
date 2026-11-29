import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Code2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { AlgorithmDefinition, StepSnapshot } from '../types/algorithm';
import { SPRING_FAST } from '../utils/motion';
import type { CodeLanguage } from './CodePanel';
import { WatchList } from './WatchList';

export interface MobileCodeStripProps {
  algorithm: AlgorithmDefinition;
  language: CodeLanguage;
  onChangeLanguage: (lang: CodeLanguage) => void;
  activePseudoLine: number;
  activeCppLine: number;
  activeTextLine?: number;
  watch: StepSnapshot['watch'];
  prevWatch?: StepSnapshot['watch'];
}

export function MobileCodeStrip({
  algorithm,
  language,
  onChangeLanguage,
  activePseudoLine,
  activeCppLine,
  activeTextLine,
  watch,
  prevWatch,
}: MobileCodeStripProps) {
  const [expanded, setExpanded] = useState(false);
  const activeLineRef = useRef<HTMLLIElement | null>(null);

  const lines =
    language === 'text'
      ? (algorithm.textCode ?? [])
      : language === 'pseudo'
        ? algorithm.pseudocode
        : algorithm.cppCode;

  const activeLineNum =
    language === 'text' ? (activeTextLine ?? 1) : language === 'pseudo' ? activePseudoLine : activeCppLine;

  const rawActiveLine = lines[activeLineNum - 1] ?? '';
  const compactActiveLine = rawActiveLine.trim();

  const langOptions: Array<{ id: CodeLanguage; label: string }> = [
    ...(algorithm.textCode && algorithm.textCode.length > 0
      ? [{ id: 'text' as const, label: 'Text' }]
      : []),
    ...(algorithm.pseudocode.length > 0
      ? [{ id: 'pseudo' as const, label: 'Pseudo' }]
      : []),
    ...(algorithm.cppCode.length > 0 ? [{ id: 'cpp' as const, label: 'C++' }] : []),
  ];

  const langShortLabel =
    language === 'text' ? 'TEXT' : language === 'pseudo' ? 'PSEUDOCODE' : 'C++';

  /* Auto-scroll to highlighted line whenever expanded opens or active line advances */
  useEffect(() => {
    if (!expanded) return;
    const el = activeLineRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    }
  }, [expanded, activeLineNum, language]);

  return (
    <section
      aria-label="Active execution code strip"
      className="flex flex-col self-start overflow-hidden rounded-[18px] border border-[#ff5a1f]/45 bg-[#0d0907] lg:hidden"
    >
      {/* Active-line spotlight bar: high contrast flat surface + orange accent stripe + obvious expand button */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse full code' : 'Expand full code'}
        className="flex min-h-[56px] w-full flex-col gap-2 border-l-[4px] border-l-[#ff5a1f] bg-[#160b06] px-3.5 py-2.5 text-left transition-colors duration-150 hover:bg-[#1c0e08] active:bg-[#22110a]"
      >
        {/* Top micro-row: Line badge + language label + Expand/Hide CTA pill */}
        <div className="flex w-full items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-[6px] bg-[#ff5a1f] px-2 py-0.5 font-mono text-xs font-bold text-black tabular-nums">
              L{activeLineNum}
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-[#ffb08f] uppercase">
              {langShortLabel}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-[8px] border border-[#ff5a1f]/45 bg-[#24120a] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#ededed]">
            <Code2 className="h-3.5 w-3.5 text-[#ff5a1f]" aria-hidden="true" />
            <span>{expanded ? 'Hide code' : 'Full code'}</span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#ff5a1f] transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </span>
        </div>

        {/* Highlighted executing statement: crisp 16px white monospace */}
        <code className="block w-full font-mono text-base font-semibold leading-[1.45] tracking-[-0.015em] break-words whitespace-pre-wrap text-white">
          {compactActiveLine.length > 0 ? compactActiveLine : '\u00A0'}
        </code>
      </button>

      {/* Expandable full code listing + language tabs + Watch variables */}
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={SPRING_FAST}
            className="overflow-hidden border-t border-[#1b1b1d] bg-[#070708]"
          >
            {/* Language selector + line count */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b1b1d] px-3 py-2">
              <div
                role="group"
                aria-label="Mobile code language toggle"
                className="inline-flex rounded-[12px] border border-[#1b1b1d] bg-[#0b0b0d] p-0.5"
              >
                {langOptions.map((opt) => {
                  const active = language === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeLanguage(opt.id)}
                      aria-pressed={active}
                      className={`min-h-[44px] rounded-[10px] px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                        active
                          ? 'border border-[#2c2c31] bg-[#16161a] text-[#ededed]'
                          : 'text-[#a1a1aa] hover:text-[#ededed]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-xs text-[#8b8b93] tabular-nums">
                {lines.length} lines
              </span>
            </div>

            {/* Full code listing */}
            <div className="max-h-[280px] overflow-auto px-2 py-2.5">
              <ol className="m-0 list-none p-0 font-mono text-[13px] leading-[1.75]">
                {lines.map((lineText, idx) => {
                  const lineNum = idx + 1;
                  const isActive = lineNum === activeLineNum;
                  return (
                    <li
                      key={`${language}-${lineNum}`}
                      ref={isActive ? activeLineRef : undefined}
                      aria-current={isActive ? 'step' : undefined}
                      className={`relative flex items-start rounded-[8px] px-2.5 py-0.5 ${
                        isActive ? 'bg-[#22100a]' : ''
                      }`}
                    >
                      {isActive && (
                        <span
                          className="absolute top-0 left-0 h-full w-[3px] rounded-l-[8px] bg-[#ff5a1f]"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        aria-hidden="true"
                        className={`relative z-10 mr-3 inline-block w-6 shrink-0 text-right select-none tabular-nums ${
                          isActive ? 'font-bold text-[#ff5a1f]' : 'text-[#8b8b93]'
                        }`}
                      >
                        {lineNum}
                      </span>
                      <pre
                        className={`relative z-10 m-0 font-mono ${
                          language === 'text' ? 'whitespace-pre-wrap' : 'whitespace-pre'
                        } ${isActive ? 'font-semibold text-white' : 'text-[#a1a1aa]'}`}
                      >
                        {lineText.length > 0 ? lineText : ' '}
                      </pre>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Live variable watch */}
            <WatchList watch={watch} prevWatch={prevWatch} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
