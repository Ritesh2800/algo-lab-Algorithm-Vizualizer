import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { getAlgorithmsByTopic } from '../algorithms';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [expandedTopic, setExpandedTopic] = useState<TopicId | null>(activeTopic);

  /* Close menu on ESC */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  /* Close menu when switching to desktop */
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const handler = () => {
      if (mq.matches) setMenuOpen(false);
    };
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const handleToggleMenu = useCallback(() => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setExpandedTopic(activeTopic);
      }
      return next;
    });
  }, [activeTopic]);

  const handleToggleTopicAccordion = useCallback((topic: TopicId) => {
    setExpandedTopic((prev) => (prev === topic ? null : topic));
  }, []);

  const handleSelectAlgorithmMobile = useCallback(
    (algoId: string) => {
      onSelectAlgorithm(algoId);
      setMenuOpen(false);
    },
    [onSelectAlgorithm],
  );

  const activeTopicLabel = topics.find((t) => t.id === activeTopic)?.label ?? '';
  const activeAlgoName = algorithms.find((a) => a.id === activeAlgorithmId)?.name ?? '';

  return (
    <header className="w-full border-b border-[#1b1b1d] bg-black">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3 px-3 py-2.5 sm:px-6 lg:px-8 lg:py-4">
        {/* Top row: Wordmark + hamburger (mobile) | Wordmark + topic tabs (desktop) */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center justify-between gap-3">
            <a
              href="#main-stage"
              className="sr-only focus:not-sr-only focus:rounded-[12px] focus:bg-[#141418] focus:px-3 focus:py-2 focus:text-sm focus:text-[#ededed]"
            >
              Skip to visualizer
            </a>
            <span
              aria-label="algo lab"
              className="shrink-0 font-display text-[20px] font-bold tracking-[-0.03em] text-[#ededed] select-none sm:text-[22px]"
            >
              algo<span className="text-[#ff5a1f]">/</span>lab
            </span>

            {/* Mobile: show active topic/algorithm context + hamburger */}
            <div className="flex min-w-0 items-center gap-2 lg:hidden">
              <span className="truncate font-mono text-xs text-[#a1a1aa]">
                {activeTopicLabel} · {activeAlgoName}
              </span>
              <button
                type="button"
                onClick={handleToggleMenu}
                aria-expanded={menuOpen}
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[12px] border border-[#1b1b1d] bg-[#0e0e11] text-[#ededed] transition-colors duration-150 hover:bg-[#16161b] active:scale-[0.97]"
              >
                {menuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Desktop: horizontal topic tabs */}
          <nav
            aria-label="Algorithm topics"
            className="hidden lg:flex -mx-1 items-center gap-1.5 overflow-x-auto px-1 pb-1 lg:flex-wrap lg:overflow-visible lg:pb-0"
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

        {/* Desktop: algorithm chips */}
        <div
          aria-label="Algorithms in selected topic"
          role="region"
          className="hidden lg:flex -mx-1 items-center gap-1.5 overflow-x-auto px-1 pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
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

      {/* Mobile slide-out drawer with category accordion */}
      <AnimatePresence>
        {menuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 z-40 bg-black/70 lg:hidden"
              onClick={() => setMenuOpen(false)}
              aria-hidden="true"
            />

            {/* Drawer */}
            <motion.nav
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 420, damping: 38 }}
              aria-label="Mobile algorithm navigation"
              className="fixed top-0 right-0 z-50 flex h-dvh w-[300px] max-w-[85vw] flex-col overflow-y-auto border-l border-[#1b1b1d] bg-[#070708] lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[#1b1b1d] px-4 py-3.5">
                <span className="font-display text-base font-semibold tracking-[-0.02em] text-[#ededed]">
                  Topics &amp; Algorithms
                </span>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[12px] text-[#a1a1aa] transition-colors hover:bg-[#141418] hover:text-[#ededed]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>

              <div className="flex-1 px-2.5 py-2.5">
                {topics.map((topic) => {
                  const isExpanded = expandedTopic === topic.id;
                  const isCurrent = topic.id === activeTopic;
                  const topicAlgos = getAlgorithmsByTopic(topic.id);

                  return (
                    <div key={topic.id} className="mb-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleTopicAccordion(topic.id)}
                        aria-expanded={isExpanded}
                        className={`flex min-h-[44px] w-full items-center justify-between rounded-[12px] px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                          isCurrent
                            ? 'border border-[#2c2c31] bg-[#141418] text-[#ededed]'
                            : 'text-[#a1a1aa] hover:bg-[#0e0e11] hover:text-[#ededed]'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{topic.label}</span>
                          <span className="font-mono text-[11px] text-[#8b8b93] tabular-nums">
                            {topicAlgos.length}
                          </span>
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform duration-200 ${
                            isExpanded ? 'rotate-180 text-[#ff5a1f]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <AnimatePresence initial={false}>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2, ease: 'easeInOut' }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-0.5 py-1 pl-3 pr-1">
                              {topicAlgos.map((algo) => {
                                const selected = algo.id === activeAlgorithmId;
                                return (
                                  <button
                                    key={algo.id}
                                    type="button"
                                    onClick={() => handleSelectAlgorithmMobile(algo.id)}
                                    aria-current={selected ? 'true' : undefined}
                                    className={`flex min-h-[44px] items-center gap-2 rounded-[10px] px-3 py-2 text-left text-xs font-medium transition-colors duration-150 ${
                                      selected
                                        ? 'bg-[#22100a] text-[#ededed]'
                                        : 'text-[#a1a1aa] hover:bg-[#0e0e11] hover:text-[#ededed]'
                                    }`}
                                  >
                                    {selected && (
                                      <span
                                        className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff5a1f]"
                                        aria-hidden="true"
                                      />
                                    )}
                                    <span className="flex-1">{algo.name}</span>
                                    {algo.wasPlainEnglish && (
                                      <span
                                        className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#38d9ff]"
                                        title="English prose / diagram notes from PDF shown in Text section"
                                        aria-label="verbatim text steps from PDF"
                                      />
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            </motion.nav>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
