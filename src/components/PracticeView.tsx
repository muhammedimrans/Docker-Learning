import React, { useMemo, useState } from 'react';
import { CheckCircle2, XCircle, Terminal, HelpCircle, RotateCcw } from 'lucide-react';
import type { Difficulty } from '../types/course';
import { PRACTICE_QUESTIONS } from '../data/cheatsheetsAndPractice';
import { validateCommandDrill } from '../engine/courseProgress';

interface PracticeViewProps {
  solvedIds: string[];
  onMarkSolved: (questionId: string) => void;
  onResetPractice: () => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  solvedIds,
  onMarkSolved,
  onResetPractice,
}) => {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | Difficulty>('All');
  const [selectedChoice, setSelectedChoice] = useState<Record<string, number>>({});
  const [drillInput, setDrillInput] = useState<Record<string, string>>({});
  const [drillFeedback, setDrillFeedback] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [showSample, setShowSample] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    if (difficultyFilter === 'All') return PRACTICE_QUESTIONS;
    return PRACTICE_QUESTIONS.filter((q) => q.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const solvedSet = useMemo(() => new Set(solvedIds), [solvedIds]);

  const handleSelectOption = (questionId: string, optionIdx: number, correctIdx: number) => {
    setSelectedChoice((prev) => ({ ...prev, [questionId]: optionIdx }));
    if (optionIdx === correctIdx) {
      onMarkSolved(questionId);
    }
  };

  const handleCheckDrill = (qId: string) => {
    const q = PRACTICE_QUESTIONS.find((item) => item.id === qId);
    if (!q) return;
    const ok = validateCommandDrill(q, drillInput[qId] ?? '');
    setDrillFeedback((prev) => ({ ...prev, [qId]: ok ? 'correct' : 'wrong' }));
    if (ok) {
      onMarkSolved(qId);
    }
  };

  return (
    <main className="flex-1 min-w-0 p-4 lg:p-6 max-w-[1160px] mx-auto w-full flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[var(--text-muted)]">
            Hands-On Scenarios · Command Drills · Bug Hunts
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Docker Practice Arena
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Diagnose broken Dockerfiles, debug Compose startup races, and write real Docker CLI commands.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="text-xs font-mono text-[var(--text-primary)] tabular-nums">
            Solved: <strong>{solvedIds.length}</strong> / {PRACTICE_QUESTIONS.length}
          </div>

          {solvedIds.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setSelectedChoice({});
                setDrillInput({});
                setDrillFeedback({});
                onResetPractice();
              }}
              className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-xs font-mono text-[var(--text-secondary)] inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setDifficultyFilter(level)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              difficultyFilter === level
                ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border-[var(--border-ink)]'
                : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-ink)]'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {/* Questions List */}
      <div className="space-y-4">
        {filtered.map((q, idx) => {
          const isSolved = solvedSet.has(q.id);
          const chosen = selectedChoice[q.id];
          const isAnsweredMcq = typeof chosen === 'number';
          const isCorrectMcq = isAnsweredMcq && chosen === q.correctOptionIndex;
          const drillStatus = drillFeedback[q.id];

          return (
            <article
              key={q.id}
              className="notebook-card rounded-2xl p-5 bg-[var(--bg-elevated)] space-y-4"
            >
              {/* Clean unboxed metadata header */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[var(--text-muted)]">
                <span>
                  Challenge {idx + 1} · {q.difficulty} ·{' '}
                  {q.type === 'command-drill'
                    ? 'Command Drill'
                    : q.type === 'bug-hunt'
                      ? 'Spot the Bug'
                      : 'Architecture Scenario'}
                </span>
                {isSolved && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#15803D] dark:text-[#86EFAC]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Solved
                  </span>
                )}
              </div>

              <h2 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                {q.prompt}
              </h2>

              {q.contextSnippet && (
                <pre className="p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono overflow-x-auto text-[var(--text-primary)]">
                  <code>{q.contextSnippet}</code>
                </pre>
              )}

              {q.type === 'command-drill' ? (
                <div className="space-y-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleCheckDrill(q.id);
                    }}
                    className="flex flex-col sm:flex-row gap-2"
                  >
                    <div className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl bg-[#191816] text-[#F2ECE4] border border-[#34312C]">
                      <Terminal className="w-4 h-4 text-[#86EFAC] shrink-0" />
                      <label htmlFor={`drill-${q.id}`} className="sr-only">
                        Command answer for challenge {idx + 1}
                      </label>
                      <input
                        id={`drill-${q.id}`}
                        type="text"
                        value={drillInput[q.id] ?? ''}
                        onChange={(e) =>
                          setDrillInput((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Type your docker command…"
                        className="flex-1 bg-transparent font-mono text-xs text-white placeholder-[#7C756B] focus:outline-none"
                        spellCheck={false}
                      />
                    </div>
                    <button
                      type="submit"
                      className="tactile-btn px-4 py-2 rounded-xl text-xs font-mono font-semibold bg-[var(--accent-sage)] text-[var(--accent-sage-text)] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Verify Command
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setShowSample((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                      }
                      className="px-3 py-2 rounded-xl text-xs font-mono border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-[var(--text-secondary)] inline-flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <HelpCircle className="w-3.5 h-3.5" />
                      {showSample[q.id] ? 'Hide Answer' : 'Show Reference'}
                    </button>
                  </form>

                  {showSample[q.id] && q.sampleCommand && (
                    <div className="p-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs font-mono text-[var(--text-primary)]">
                      Reference: <code>{q.sampleCommand}</code>
                    </div>
                  )}

                  {drillStatus && (
                    <div
                      className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2 ${
                        drillStatus === 'correct'
                          ? 'bg-[#EAF6E1] border-[#9AD18B] text-[#155E2A] dark:bg-[#1E3323] dark:border-[#396742] dark:text-[#C8F0CA]'
                          : 'bg-[#FDECEC] border-[#EEB0B2] text-[#9F1239] dark:bg-[#3B1E21] dark:border-[#783A40] dark:text-[#FDA4AF]'
                      }`}
                    >
                      {drillStatus === 'correct' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <strong>
                          {drillStatus === 'correct'
                            ? 'Exact flags verified. '
                            : 'Missing one or more required flags. '}
                        </strong>
                        {q.explanation}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {q.options?.map((opt, optIdx) => {
                    const isPicked = chosen === optIdx;
                    const isRight = optIdx === q.correctOptionIndex;
                    let style =
                      'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-[var(--text-primary)]';
                    if (isAnsweredMcq) {
                      if (isRight) {
                        style =
                          'bg-[#EAF6E1] border-[#4B9B54] text-[#15431C] dark:bg-[#1E3323] dark:border-[#4B9B54] dark:text-[#C8F0CA]';
                      } else if (isPicked && !isRight) {
                        style =
                          'bg-[#FDECEC] border-[#D9535A] text-[#7A1219] dark:bg-[#3B1E21] dark:border-[#D9535A] dark:text-[#FDA4AF]';
                      }
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          handleSelectOption(q.id, optIdx, q.correctOptionIndex ?? 0)
                        }
                        className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors flex items-start gap-3 cursor-pointer ${style}`}
                      >
                        <span className="font-mono text-xs font-bold shrink-0 mt-0.5">
                          {String.fromCharCode(65 + optIdx)}.
                        </span>
                        <span className="leading-snug">{opt}</span>
                      </button>
                    );
                  })}

                  {isAnsweredMcq && (
                    <div className="mt-2 p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--text-secondary)] leading-relaxed">
                      <strong className="text-[var(--text-primary)]">
                        {isCorrectMcq ? 'Correct — ' : 'Explanation — '}
                      </strong>
                      {q.explanation}
                    </div>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
};
