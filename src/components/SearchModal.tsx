import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, BookOpen, Terminal, Layers } from 'lucide-react';
import { COURSE_MODULES } from '../data/curriculum';
import { CHEATSHEET_COMMANDS } from '../data/cheatsheetsAndPractice';
import { searchCourseContent, type SearchHit } from '../engine/courseProgress';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectLessonStep: (lessonId: string, stepIndex: number) => void;
  onRunCommand: (command: string) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  open,
  onClose,
  onSelectLessonStep,
  onRunCommand,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const hits = useMemo(
    () => searchCourseContent(query, COURSE_MODULES, CHEATSHEET_COMMANDS),
    [query]
  );

  if (!open) return null;

  const handleSelect = (hit: SearchHit) => {
    if (hit.kind === 'command' && hit.commandText) {
      onRunCommand(hit.commandText);
    } else if (hit.lessonId) {
      onSelectLessonStep(hit.lessonId, hit.stepIndex ?? 0);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Search Docker course and commands"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl overflow-hidden bg-[var(--bg-elevated)] border-[1.5px] border-[var(--border-ink)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[var(--border-hairline)] flex items-center gap-3">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <label htmlFor="global-course-search" className="sr-only">
            Search lessons, concepts, and Docker commands
          </label>
          <input
            id="global-course-search"
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search overlay2, multi-stage, compose, cgroups, docker run…"
            className="flex-1 bg-transparent text-sm font-mono text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close search modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[400px] overflow-y-auto divide-y divide-[var(--border-hairline)]">
          {hits.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-[var(--text-muted)]">
              No matches for “{query}”. Try searching for <code>volume</code>, <code>dns</code>, or <code>seccomp</code>.
            </div>
          ) : (
            hits.map((hit) => (
              <button
                key={hit.id}
                type="button"
                onClick={() => handleSelect(hit)}
                className="w-full px-4 py-3 text-left hover:bg-[var(--bg-subtle)] transition-colors flex items-start gap-3 cursor-pointer"
              >
                {hit.kind === 'command' ? (
                  <Terminal className="w-4 h-4 text-[#C25E28] shrink-0 mt-0.5" />
                ) : hit.kind === 'step' ? (
                  <Layers className="w-4 h-4 text-[#0284C7] shrink-0 mt-0.5" />
                ) : (
                  <BookOpen className="w-4 h-4 text-[#2F7D4A] shrink-0 mt-0.5" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                    {hit.title}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] truncate mt-0.5">
                    {hit.subtitle}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
          <span>Click any result to jump immediately</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};
