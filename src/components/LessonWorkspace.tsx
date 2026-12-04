import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Square, Lightbulb, ExternalLink, Copy, Check, Sparkles } from 'lucide-react';
import type { CourseModule, Lesson, ReadingMode } from '../types/course';
import { resolveStepCopy } from '../engine/readingMode';
import { IsometricStage } from './IsometricStage';

interface LessonWorkspaceProps {
  module: CourseModule;
  lesson: Lesson;
  stepIndex: number;
  isCompleted: boolean;
  nextLesson: Lesson | null;
  readingMode: ReadingMode;
  onChangeReadingMode: (mode: ReadingMode) => void;
  onSelectStep: (idx: number) => void;
  onCompleteLesson: (lessonId: string) => void;
  onSelectLesson: (lessonId: string) => void;
  onTryInLab: (cmd: string) => void;
}

const CALLOUT_STYLES = {
  violet: 'bg-[#F2ECFC] border-[#C9B7EE] text-[#2B1F47] dark:bg-[#2B2240] dark:border-[#523E7A] dark:text-[#E5DCFA]',
  sage: 'bg-[#EAF6E1] border-[#B4DCA0] text-[#1A3F1F] dark:bg-[#1E3323] dark:border-[#396742] dark:text-[#D1F2D6]',
  amber: 'bg-[#FDF3DC] border-[#E8C77F] text-[#45300A] dark:bg-[#382C16] dark:border-[#6E5524] dark:text-[#F8E2B4]',
  blue: 'bg-[#E9F4FE] border-[#A7D2F5] text-[#13324D] dark:bg-[#1B2F42] dark:border-[#345C80] dark:text-[#CFE7FC]',
  coral: 'bg-[#FDECEC] border-[#EEB0B2] text-[#4C171B] dark:bg-[#3B1E21] dark:border-[#783A40] dark:text-[#FAD2D4]',
};

export const LessonWorkspace: React.FC<LessonWorkspaceProps> = ({
  module,
  lesson,
  stepIndex,
  isCompleted,
  nextLesson,
  readingMode,
  onChangeReadingMode,
  onSelectStep,
  onCompleteLesson,
  onSelectLesson,
  onTryInLab,
}) => {
  const [isPaused, setIsPaused] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [codeCopied, setCodeCopied] = useState(false);

  const safeStepIndex = Math.min(stepIndex, Math.max(0, lesson.steps.length - 1));
  const step = lesson.steps[safeStepIndex];
  const isFirst = safeStepIndex === 0;
  const isLast = safeStepIndex === lesson.steps.length - 1;
  const nextStep = !isLast ? lesson.steps[safeStepIndex + 1] : null;

  // Auto-mark completed when user reaches the last step
  useEffect(() => {
    if (isLast && !isCompleted) {
      onCompleteLesson(lesson.id);
    }
  }, [isLast, isCompleted, lesson.id, onCompleteLesson]);

  // Keyboard shortcuts matching designed-to-scale: Left/Right step, R replay, Space pause
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight' && safeStepIndex < lesson.steps.length - 1) {
        e.preventDefault();
        onSelectStep(safeStepIndex + 1);
      } else if (e.key === 'ArrowLeft' && safeStepIndex > 0) {
        e.preventDefault();
        onSelectStep(safeStepIndex - 1);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        setReplayKey((k) => k + 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [safeStepIndex, lesson.steps.length, onSelectStep]);

  if (!step) return null;

  const copy = resolveStepCopy(step, readingMode);
  const unlockedSet = new Set(step.unlocksObjectives);
  const calloutStyle = CALLOUT_STYLES[step.calloutTone ?? 'violet'];

  const handleCopyCode = () => {
    if (!step.codeBlock) return;
    navigator.clipboard?.writeText(step.codeBlock.code).catch(() => {});
    setCodeCopied(true);
    window.setTimeout(() => setCodeCopied(false), 1500);
  };

  return (
    <div className="flex-1 min-w-0 grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_350px] gap-4 p-4 lg:p-5 items-start">
      {/* Center Main Column */}
      <main className="min-w-0 flex flex-col gap-4">
        {/* Lesson Title Header — Clean Zero-Pill Metadata */}
        <div className="px-1">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
            <span>
              {module.index}. {module.title} / Lesson {lesson.lessonNumberInModule} of{' '}
              {module.lessons.length}
            </span>
            <span className="tabular-nums">
              {lesson.durationMin} min · {lesson.difficulty} · {lesson.steps.length} steps
            </span>
          </div>

          <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            {lesson.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-3xl leading-relaxed">
            {lesson.subtitle}
          </p>
        </div>

        {/* Interactive Isometric Diagram Stage */}
        <IsometricStage
          metrics={step.metrics}
          nodes={step.nodes}
          edges={step.edges}
          command={step.command}
          isPaused={isPaused}
          replayKey={replayKey}
          onTogglePause={() => setIsPaused((p) => !p)}
          onReplay={() => {
            setIsPaused(false);
            setReplayKey((k) => k + 1);
          }}
          onTryInLab={onTryInLab}
        />

        {/* Optional Dockerfile / YAML Code Preview Card */}
        {step.codeBlock && (
          <div className="notebook-card rounded-xl overflow-hidden">
            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-[var(--text-primary)]">
                {step.codeBlock.filename}
              </span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
              >
                {codeCopied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                {codeCopied ? 'Copied' : 'Copy snippet'}
              </button>
            </div>
            <pre className="p-4 text-xs font-mono leading-relaxed overflow-x-auto bg-[var(--bg-surface)] text-[var(--text-primary)]">
              <code>{step.codeBlock.code}</code>
            </pre>
          </div>
        )}

        {/* Bottom Stepper Strip ("In this lesson") */}
        <section
          aria-label="Lesson steps"
          className="notebook-card rounded-2xl px-4 py-3.5 bg-[var(--bg-elevated)]"
        >
          <div className="flex items-center justify-between text-xs font-mono mb-3">
            <span className="font-semibold text-[var(--text-primary)]">In this lesson</span>
            <span className="text-[var(--text-muted)] tabular-nums">
              Step {safeStepIndex + 1} of {lesson.steps.length}
            </span>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-5 left-[8%] right-[8%] h-px bg-[var(--border-hairline)]"
            />
            <ol className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 relative">
              {lesson.steps.map((s, idx) => {
                const isCurrent = idx === safeStepIndex;
                const isVisited = idx < safeStepIndex;
                return (
                  <li key={s.id} className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => onSelectStep(idx)}
                      aria-current={isCurrent ? 'step' : undefined}
                      className="group w-full flex flex-col items-center gap-1.5 py-1 px-1 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--border-ink)] cursor-pointer"
                    >
                      <span
                        className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono font-bold tabular-nums transition-all ${
                          isCurrent
                            ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border-[1.5px] border-[var(--border-ink)] shadow-[0_2px_0_var(--border-ink)]'
                            : isVisited
                              ? 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-ink)]'
                              : 'bg-[var(--bg-elevated)] text-[var(--text-muted)] border border-[var(--border-hairline)] group-hover:border-[var(--border-ink)]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className={`text-[11px] font-mono text-center leading-tight truncate max-w-full ${
                          isCurrent
                            ? 'font-bold text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {s.shortLabel}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </main>

      {/* Right Narrative Inspector & You'll Learn Rail */}
      <aside className="flex flex-col gap-4 xl:sticky xl:top-[76px]">
        <div className="notebook-card rounded-2xl p-5 flex flex-col justify-between bg-[var(--bg-elevated)] min-h-[450px]">
          <div>
            {/* Step header row */}
            <div className="flex items-center justify-between text-xs font-mono pb-3 border-b border-[var(--border-hairline)]">
              <span className="font-semibold text-[var(--text-muted)] tabular-nums">
                Step {safeStepIndex + 1} / {lesson.steps.length}
              </span>
              <span className="font-semibold text-[var(--text-primary)]">
                {step.phase}
              </span>
            </div>

            {/* Easy Mode (10th-grade friendly) vs Original Technical revert switch */}
            <div
              role="group"
              aria-label="Explanation style"
              className="mt-3 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] grid grid-cols-2 gap-1"
            >
              <button
                type="button"
                aria-pressed={readingMode === 'simple'}
                onClick={() => onChangeReadingMode('simple')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  readingMode === 'simple'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Easy Mode
              </button>
              <button
                type="button"
                aria-pressed={readingMode === 'technical'}
                onClick={() => onChangeReadingMode('technical')}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  readingMode === 'technical'
                    ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] shadow-sm border border-[var(--border-hairline)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                Original (Tech)
              </button>
            </div>

            <h2 className="mt-4 text-lg font-bold tracking-tight text-[var(--text-primary)] leading-snug">
              {copy.title}
            </h2>

            <div className="mt-3 space-y-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              {copy.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>

            {/* Everyday Real-Life Example Box in Easy Mode */}
            {copy.exampleBody && (
              <div className="mt-4 rounded-xl border border-[#E5C98E] bg-[#FDF6E7] text-[#432E09] dark:bg-[#332917] dark:border-[#634E24] dark:text-[#F6E3BC] p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold mb-1">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{copy.exampleTitle ?? 'Real-life example'}</span>
                </div>
                <p className="text-xs leading-relaxed opacity-95">{copy.exampleBody}</p>
              </div>
            )}

            {/* Key Idea / Simple Takeaway Callout */}
            <div className={`mt-3.5 rounded-xl border p-3.5 ${calloutStyle}`}>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold mb-1">
                <Lightbulb className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.calloutTitle}</span>
              </div>
              <p className="text-xs leading-relaxed opacity-95">{copy.calloutBody}</p>
            </div>

            {/* What Changed Delta List */}
            {step.whatChanged && step.whatChanged.length > 0 && (
              <div className="mt-4">
                <div className="text-[11px] font-mono font-semibold text-[var(--text-muted)] mb-1.5">
                  What changed
                </div>
                <ul className="space-y-1">
                  {step.whatChanged.map((item, i) => (
                    <li
                      key={i}
                      className={`text-xs font-mono ${
                        item.startsWith('-')
                          ? 'text-[#BE123C] dark:text-[#FDA4AF]'
                          : 'text-[#15803D] dark:text-[#86EFAC]'
                      }`}
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Step Navigation Controls */}
          <div className="mt-6 pt-4 border-t border-[var(--border-hairline)]">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isFirst}
                onClick={() => onSelectStep(safeStepIndex - 1)}
                className="tactile-btn inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[var(--bg-surface)] text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Back
              </button>

              {nextStep ? (
                <button
                  type="button"
                  onClick={() => onSelectStep(safeStepIndex + 1)}
                  className="tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[var(--accent-sage)] hover:bg-[var(--accent-sage-hover)] text-[var(--accent-sage-text)] truncate cursor-pointer"
                >
                  <span className="truncate">Next: {nextStep.shortLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ) : nextLesson ? (
                <button
                  type="button"
                  onClick={() => {
                    onCompleteLesson(lesson.id);
                    onSelectLesson(nextLesson.id);
                  }}
                  className="tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[var(--accent-sage)] hover:bg-[var(--accent-sage-hover)] text-[var(--accent-sage-text)] truncate cursor-pointer"
                >
                  <span className="truncate">Next Lesson</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onCompleteLesson(lesson.id)}
                  className="tactile-btn flex-1 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-mono font-semibold bg-[var(--accent-sage)] text-[var(--accent-sage-text)] cursor-pointer"
                >
                  Course Complete
                </button>
              )}
            </div>

            <div className="mt-2.5 text-center text-[11px] font-mono text-[var(--text-muted)]">
              ← → step · R replay · Space pause
            </div>
          </div>
        </div>

        {/* You'll Learn Checklist + Official Doc Link */}
        <div className="notebook-card rounded-2xl p-4 bg-[var(--bg-elevated)]">
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-xs font-mono font-bold text-[var(--text-primary)]">
              You’ll learn
            </h3>
            <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
              {unlockedSet.size}/{lesson.learningObjectives.length}
            </span>
          </div>
          <ul className="space-y-2">
            {lesson.learningObjectives.map((obj, idx) => {
              const checked = unlockedSet.has(idx) || isCompleted;
              return (
                <li
                  key={idx}
                  className={`flex items-start gap-2 text-xs leading-snug ${
                    checked ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {checked ? (
                    <CheckSquare className="w-4 h-4 text-[#2F7D4A] shrink-0 mt-0.5" />
                  ) : (
                    <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
                  )}
                  <span>{obj}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-3.5 pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
            <span>Official Docker Docs</span>
            <a
              href={`https://${lesson.officialDocRef}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-[var(--text-primary)] hover:underline truncate max-w-[190px]"
            >
              <span className="truncate">{lesson.officialDocRef.replace('docs.docker.com/', '')}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
        </div>
      </aside>
    </div>
  );
};
