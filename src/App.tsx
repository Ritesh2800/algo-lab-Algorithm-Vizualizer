import { MotionConfig } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ALL_ALGORITHMS, getAlgorithmsByTopic, TOPICS } from './algorithms';
import { CodePanel, type CodeLanguage } from './components/CodePanel';
import { MobileCodeStrip } from './components/MobileCodeStrip';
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

  const handleSelectAlgorithm = useCallback((algoId: string) => {
    const next = ALL_ALGORITHMS.find((a) => a.id === algoId);
    if (next) {
      setActiveTopic(next.topic);
      setActiveAlgorithmId(next.id);
      setActivePresetId(next.presets[0].id);
    } else {
      setActiveAlgorithmId(algoId);
    }
    setStepIndex(0);
    setIsPlaying(false);
  }, []);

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

        <main className="mx-auto grid w-full max-w-[1440px] flex-1 content-start items-start grid-cols-1 gap-2.5 px-3 py-2.5 sm:gap-5 sm:px-6 sm:py-5 lg:content-stretch lg:items-stretch lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <Stage
              algorithm={activeAlgorithm}
              activePresetId={activePresetId}
              onSelectPreset={handleSelectPreset}
              step={currentStep}
              totalSteps={steps.length}
            />
          </div>

          {/* Mobile: prominent active code line spotlight with expand option (< lg) */}
          <MobileCodeStrip
            algorithm={activeAlgorithm}
            language={effectiveLanguage}
            onChangeLanguage={setCodeLanguage}
            activeTextLine={currentStep.textLine}
            activePseudoLine={currentStep.pseudoLine}
            activeCppLine={currentStep.cppLine}
            watch={currentStep.watch}
            prevWatch={prevStep?.watch}
          />

          {/* Desktop: full code panel (>= lg) */}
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
