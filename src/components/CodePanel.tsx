import { motion } from 'motion/react';
import { useEffect, useRef } from 'react';
import type { StepSnapshot } from '../types/algorithm';
import { SPRING_FAST } from '../utils/motion';
import { WatchList } from './WatchList';

export type CodeLanguage = 'text' | 'pseudo' | 'cpp';

export interface CodePanelProps {
  textCode?: string[];
  pseudocode: string[];
  cppCode: string[];
  language: CodeLanguage;
  onChangeLanguage: (lang: CodeLanguage) => void;
  activeTextLine?: number;
  activePseudoLine: number;
  activeCppLine: number;
  watch: StepSnapshot['watch'];
  prevWatch?: StepSnapshot['watch'];
}

export function CodePanel({
  textCode,
  pseudocode,
  cppCode,
  language,
  onChangeLanguage,
  activeTextLine,
  activePseudoLine,
  activeCppLine,
  watch,
  prevWatch,
}: CodePanelProps) {
  const options: Array<{ id: CodeLanguage; label: string }> = [
    ...(textCode && textCode.length > 0 ? [{ id: 'text' as const, label: 'Text' }] : []),
    ...(pseudocode.length > 0 ? [{ id: 'pseudo' as const, label: 'Pseudocode' }] : []),
    ...(cppCode.length > 0 ? [{ id: 'cpp' as const, label: 'C++' }] : []),
  ];

  const lines =
    language === 'text' ? (textCode ?? []) : language === 'pseudo' ? pseudocode : cppCode;
  const activeLine =
    language === 'text'
      ? (activeTextLine ?? 1)
      : language === 'pseudo'
        ? activePseudoLine
        : activeCppLine;
  const lineRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const el = lineRefs.current[activeLine - 1];
    if (el && typeof el.scrollIntoView === 'function') {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({
        block: 'nearest',
        behavior: reduced ? 'auto' : 'smooth',
      });
    }
  }, [activeLine, language]);

  return (
    <aside
      aria-label="Algorithm code and variable watch"
      className="flex flex-col overflow-hidden rounded-[20px] border border-[#1b1b1d] bg-[#070708]"
    >
      {/* Header with Text / Pseudocode / C++ toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1b1b1d] px-4 py-3 sm:px-5">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-sm font-semibold tracking-[-0.02em] text-[#ededed]">
            Execution Trace
          </h2>
          <span className="font-mono text-xs text-[#8b8b93]">
            L{activeLine}
          </span>
        </div>

        <div
          role="group"
          aria-label="Code language toggle"
          className="inline-flex rounded-[12px] border border-[#1b1b1d] bg-[#0b0b0d] p-0.5"
        >
          {options.map((option) => {
            const active = language === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onChangeLanguage(option.id)}
                aria-pressed={active}
                className={`relative min-h-[40px] rounded-[10px] px-3 py-1.5 font-mono text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                  active ? 'text-[#ededed]' : 'text-[#a1a1aa] hover:text-[#ededed]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="code-lang-toggle"
                    transition={SPRING_FAST}
                    className="absolute inset-0 rounded-[10px] border border-[#2c2c31] bg-[#16161a]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Scrollable Code Block */}
      <div className="max-h-[380px] overflow-auto px-2 py-3 lg:max-h-[430px]">
        <ol className="m-0 list-none p-0 font-mono text-[12.5px] leading-[1.7] sm:text-[13px]">
          {lines.map((lineText, idx) => {
            const lineNum = idx + 1;
            const isActive = lineNum === activeLine;
            return (
              <li
                key={`${language}-${lineNum}`}
                ref={(el) => {
                  lineRefs.current[idx] = el;
                }}
                aria-current={isActive ? 'step' : undefined}
                className="relative flex items-start rounded-[8px] px-2.5 py-0.5"
              >
                {isActive && (
                  <motion.div
                    layoutId={`active-code-line-${language}`}
                    transition={SPRING_FAST}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-[8px] border-l-[3px] border-[#ff5a1f] bg-[#22100a]"
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`relative z-10 mr-3.5 inline-block w-6 shrink-0 text-right select-none tabular-nums ${
                    isActive ? 'font-semibold text-[#ff5a1f]' : 'text-[#8b8b93]'
                  }`}
                >
                  {lineNum}
                </span>
                <pre
                  className={`relative z-10 m-0 font-mono ${
                    language === 'text' ? 'whitespace-pre-wrap' : 'whitespace-pre'
                  } ${
                    isActive ? 'font-medium text-[#ededed]' : 'text-[#a1a1aa]'
                  }`}
                >
                  {lineText.length > 0 ? lineText : ' '}
                </pre>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Watch Variables */}
      <WatchList watch={watch} prevWatch={prevWatch} />
    </aside>
  );
}
