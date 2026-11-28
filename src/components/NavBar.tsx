import { motion } from 'motion/react';
import type { AlgorithmDefinition, TopicId, TopicMeta } from '../types/algorithm';
import { SPRING_FAST } from '../utils/motion';

export interface NavBarProps {
  topics: TopicMeta[];
  activeTopic: TopicId;
  onSelectTopic: (topic: TopicId) => void;
  algorithms: AlgorithmDefinition[];
  activeAlgorithmId: string;
  onSelectAlgorithm: (algorithmId: string) => void;
}

export function NavBar({
  topics,
  activeTopic,
  onSelectTopic,
  algorithms,
  activeAlgorithmId,
  onSelectAlgorithm,
}: NavBarProps) {
  return (
    <header className="w-full border-b border-[#1b1b1d] bg-black">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-4 py-4 sm:px-6 lg:px-8">
        {/* Top row: Wordmark + Topic Navigation */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-baseline justify-between gap-4">
            <a
              href="#main-stage"
              className="sr-only focus:not-sr-only focus:rounded-[12px] focus:bg-[#141418] focus:px-3 focus:py-2 focus:text-sm focus:text-[#ededed]"
            >
              Skip to visualizer
            </a>
            <span
              aria-label="algo lab"
              className="font-display text-[22px] font-bold tracking-[-0.03em] text-[#ededed] select-none"
            >
              algo<span className="text-[#ff5a1f]">/</span>lab
            </span>
            <span className="font-mono text-xs text-[#8b8b93] lg:hidden">
              {algorithms.length} in topic
            </span>
          </div>

          <nav
            aria-label="Algorithm topics"
            className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0"
          >
            {topics.map((topic) => {
              const selected = topic.id === activeTopic;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => onSelectTopic(topic.id)}
                  aria-current={selected ? 'page' : undefined}
                  className={`relative min-h-[44px] shrink-0 rounded-[12px] px-3.5 py-2 text-sm font-medium transition-colors duration-150 active:scale-[0.97] ${
                    selected
                      ? 'text-[#ededed]'
                      : 'text-[#a1a1aa] hover:bg-[#0e0e11] hover:text-[#ededed]'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="active-topic-pill"
                      transition={SPRING_FAST}
                      className="absolute inset-0 rounded-[12px] border border-[#2c2c31] bg-[#0e0e11]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{topic.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sub-row: Algorithm chips for the selected topic */}
        <div
          aria-label="Algorithms in selected topic"
          role="region"
          className="-mx-1 flex items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {algorithms.map((algo) => {
            const selected = algo.id === activeAlgorithmId;
            return (
              <button
                key={algo.id}
                type="button"
                onClick={() => onSelectAlgorithm(algo.id)}
                aria-pressed={selected}
                className={`relative flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[12px] border px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 active:scale-[0.97] ${
                  selected
                    ? 'border-[#ededed] bg-[#141418] text-[#ededed]'
                    : 'border-[#1b1b1d] bg-[#070708] text-[#a1a1aa] hover:border-[#2c2c31] hover:bg-[#0e0e11] hover:text-[#ededed]'
                }`}
              >
                <span>{algo.name}</span>
                {algo.wasPlainEnglish && (
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full bg-[#38d9ff]"
                    title="English prose / diagram notes from PDF shown in Text section"
                    aria-label="verbatim text steps from PDF"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
}
