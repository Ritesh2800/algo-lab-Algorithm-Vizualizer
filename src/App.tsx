import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAlgorithmsByTopic, TOPICS } from './algorithms';
import { CodePanel, type CodeLanguage } from './components/CodePanel';
import { NavBar } from './components/NavBar';
import { Stage } from './components/Stage';
import { StepControls, type PlaybackSpeed } from './components/StepControls';
import type { AlgorithmDefinition, TopicId } from './types/algorithm';

function resolveCodeLanguage(algo: AlgorithmDefinition, preferred: CodeLanguage): CodeLanguage {
  const hasText = Boolean(algo.textCode && algo.textCode.length > 0);
  const hasPseudo = algo.pseudocode.length > 0;
  const hasCpp = algo.cppCode.length > 0;
  if (preferred === 'text' && hasText) return 'text';
  if (preferred === 'pseudo' && hasPseudo) return 'pseudo';
  if (preferred === 'cpp' && hasCpp) return 'cpp';
  if (hasPseudo) return 'pseudo';
  if (hasText) return 'text';
  return 'cpp';
}

/** Returns the currently-highlighted code line text for inline mobile display */
function getActiveLineText(
  algo: AlgorithmDefinition,
  language: CodeLanguage,
  pseudoLine: number,
  cppLine: number,
  textLine?: number,
): string {
  const lines =
    language === 'text' ? (algo.textCode ?? []) : language === 'pseudo' ? algo.pseudocode : algo.cppCode;
  const lineNum =
    language === 'text' ? (textLine ?? 1) : language === 'pseudo' ? pseudoLine : cppLine;
  const idx = lineNum - 1;
  if (idx >= 0 && idx < lines.length) return lines[idx];
  return '';
}

export function App() {
  const [activeTopic, setActiveTopic] = useState<TopicId>('sorting');
  const topicAlgorithms = useMemo(() => getAlgorithmsByTopic(activeTopic), [activeTopic]);

  const [activeAlgorithmId, setActiveAlgorithmId] = useState<string>('quick-sort');
  const activeAlgorithm = useMemo(
    () => topicAlgorithms.find((a) => a.id === activeAlgorithmId) ?? topicAlgorithms[0],
    [topicAlgorithms, activeAlgorithmId],
  );

  const [activePresetId, setActivePresetId] = useState<string>(
    () => activeAlgorithm.presets[0].id,
  );
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>('pseudo');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const steps = useMemo(
    () => activeAlgorithm.buildSteps(activePresetId),
    [activeAlgorithm, activePresetId],
  );

  const safeStepIndex = Math.min(stepIndex, Math.max(0, steps.length - 1));
  const currentStep = steps[safeStepIndex];
  const prevStep = safeStepIndex > 0 ? steps[safeStepIndex - 1] : undefined;

  const handleSelectTopic = useCallback((topic: TopicId) => {
    const nextAlgos = getAlgorithmsByTopic(topic);
    setActiveTopic(topic);
    if (nextAlgos[0]) {
      setActiveAlgorithmId(nextAlgos[0].id);
      setActivePresetId(nextAlgos[0].presets[0].id);
    }
    setStepIndex(0);
    setIsPlaying(false);
  }, []);

  const handleSelectAlgorithm = useCallback(
    (algoId: string) => {
      const next = topicAlgorithms.find((a) => a.id === algoId);
      setActiveAlgorithmId(algoId);
      if (next) {
        setActivePresetId(next.presets[0].id);
      }
      setStepIndex(0);
      setIsPlaying(false);
    },
    [topicAlgorithms],
  );

  const handleSelectPreset = useCallback((presetId: string) => {
    setActivePresetId(presetId);
    setStepIndex(0);
    setIsPlaying(false);
  }, []);

  const handleReset = useCallback(() => {
    setIsPlaying(false);
    setStepIndex(0);
  }, []);

  const handlePrev = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleNext = useCallback(() => {
    setIsPlaying(false);
    setStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
  }, [steps.length]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => {
      if (!prev && safeStepIndex >= steps.length - 1) {
        setStepIndex(0);
      }
      return !prev;
    });
  }, [safeStepIndex, steps.length]);

  const effectiveIsPlaying = isPlaying && safeStepIndex < steps.length - 1;

  // Auto-play timer
  useEffect(() => {
    if (!effectiveIsPlaying) return;
    const intervalMs = Math.round(950 / speed);
    const timer = window.setTimeout(() => {
      const next = Math.min(steps.length - 1, safeStepIndex + 1);
      setStepIndex(next);
      if (next >= steps.length - 1) {
        setIsPlaying(false);
      }
    }, intervalMs);
    return () => window.clearTimeout(timer);
  }, [effectiveIsPlaying, safeStepIndex, steps.length, speed]);

  // Global keyboard shortcuts (ArrowLeft / ArrowRight / Space / Home / End)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (target instanceof HTMLElement) {
        const tag = target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (target.getAttribute('role') === 'slider') return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((idx) => Math.min(steps.length - 1, idx + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex((idx) => Math.max(0, idx - 1));
      } else if (e.key === ' ' && !(target instanceof HTMLButtonElement)) {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'Home') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        setIsPlaying(false);
        setStepIndex(steps.length - 1);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [steps.length, handleTogglePlay]);

  const effectiveLanguage = resolveCodeLanguage(activeAlgorithm, codeLanguage);

  const activeLineNum =
    effectiveLanguage === 'text'
      ? (currentStep.textLine ?? 1)
      : effectiveLanguage === 'pseudo'
        ? currentStep.pseudoLine
        : currentStep.cppLine;

  const activeLineText = getActiveLineText(
    activeAlgorithm,
    effectiveLanguage,
    currentStep.pseudoLine,
    currentStep.cppLine,
    currentStep.textLine,
  );

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-dvh w-full flex-col bg-black text-[#ededed]">
        <NavBar
          topics={TOPICS}
          activeTopic={activeTopic}
          onSelectTopic={handleSelectTopic}
          algorithms={topicAlgorithms}
          activeAlgorithmId={activeAlgorithm.id}
          onSelectAlgorithm={handleSelectAlgorithm}
        />

        <main className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 gap-3 px-3 py-3 sm:gap-5 sm:px-6 sm:py-5 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <Stage
              algorithm={activeAlgorithm}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              step={currentStep}
              totalSteps={steps.length}
            />
          </div>

          {/* Mobile: inline active code line strip (visible < lg) */}
          <div
            aria-label="Current code line"
            className="flex items-center gap-2.5 rounded-[14px] border border-[#1b1b1d] bg-[#070708] px-3 py-2 lg:hidden"
          >
            <span className="shrink-0 rounded-[6px] bg-[#22100a] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#ff5a1f] tabular-nums">
              L{activeLineNum}
            </span>
            <span className="shrink-0 rounded-[6px] border border-[#1b1b1d] bg-[#0b0b0d] px-1.5 py-0.5 font-mono text-[10px] text-[#8b8b93] uppercase">
              {effectiveLanguage === 'text' ? 'Text' : effectiveLanguage === 'pseudo' ? 'Pseudo' : 'C++'}
            </span>
            <code className="line-clamp-2 min-w-0 flex-1 font-mono text-xs leading-snug text-[#ededed]">
              {activeLineText || '\u00A0'}
            </code>
          </div>

          {/* Desktop: full code panel (hidden on mobile) */}
          <div className="hidden lg:block lg:col-span-5">
            <CodePanel
              textCode={activeAlgorithm.textCode}
              pseudocode={activeAlgorithm.pseudocode}
              cppCode={activeAlgorithm.cppCode}
              language={effectiveLanguage}
              onChangeLanguage={setCodeLanguage}
              activeTextLine={currentStep.textLine}
              activePseudoLine={currentStep.pseudoLine}
              activeCppLine={currentStep.cppLine}
              watch={currentStep.watch}
              prevWatch={prevStep?.watch}
            />
          </div>
        </main>

        <StepControls
          steps={steps}
          currentStepIndex={safeStepIndex}
          isPlaying={effectiveIsPlaying}
          speed={speed}
          onReset={handleReset}
          onPrev={handlePrev}
          onNext={handleNext}
          onTogglePlay={handleTogglePlay}
          onChangeSpeed={setSpeed}
          onSelectStep={(idx) => {
            setIsPlaying(false);
            setStepIndex(idx);
          }}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
