/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Menu, Search, Sun, Moon } from 'lucide-react';
import type { AppView, ReadingMode } from './types/course';
import { COURSE_MODULES, getLessonById } from './data/curriculum';
import { calculateCourseProgress, getNextLesson } from './engine/courseProgress';
import { CourseSidebar } from './components/CourseSidebar';
import { LessonWorkspace } from './components/LessonWorkspace';
import { SandboxLabView } from './components/SandboxLabView';
import { PracticeView } from './components/PracticeView';
import { CheatsheetsView } from './components/CheatsheetsView';
import { SearchModal } from './components/SearchModal';

const STORAGE_KEYS = {
  completed: 'docker_studio_completed_v1',
  solved: 'docker_studio_solved_v1',
  theme: 'docker_studio_theme_v1',
  lastLesson: 'docker_studio_last_lesson_v1',
  readingMode: 'docker_studio_reading_mode_v1',
};

function readStringArray(key: string): string[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('learn');
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.lastLesson) || COURSE_MODULES[0].lessons[0].id;
    } catch {
      return COURSE_MODULES[0].lessons[0].id;
    }
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [completedLessonIds, setCompletedLessonIds] = useState<string[]>(() =>
    readStringArray(STORAGE_KEYS.completed)
  );
  const [solvedPracticeIds, setSolvedPracticeIds] = useState<string[]>(() =>
    readStringArray(STORAGE_KEYS.solved)
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.theme) === 'dark';
    } catch {
      return false;
    }
  });
  const [readingMode, setReadingMode] = useState<ReadingMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.readingMode);
      return saved === 'technical' ? 'technical' : 'simple';
    } catch {
      return 'simple';
    }
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingLabCommand, setPendingLabCommand] = useState<string | undefined>(undefined);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light');
    } catch {
      // Ignore storage quota errors
    }
  }, [isDark]);

  // Persist completed lessons & practice progress
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify(completedLessonIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedLessonIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.solved, JSON.stringify(solvedPracticeIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [solvedPracticeIds]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.lastLesson, activeLessonId);
    } catch {
      // Ignore storage quota errors
    }
  }, [activeLessonId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.readingMode, readingMode);
    } catch {
      // Ignore storage quota errors
    }
  }, [readingMode]);

  // Global Ctrl+K / Cmd+K shortcut for search palette
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const { module: activeModule, lesson: activeLesson } = useMemo(
    () => getLessonById(activeLessonId),
    [activeLessonId]
  );

  const progress = useMemo(
    () => calculateCourseProgress(COURSE_MODULES, completedLessonIds),
    [completedLessonIds]
  );

  const nextLesson = useMemo(
    () => getNextLesson(COURSE_MODULES, activeLesson.id),
    [activeLesson.id]
  );

  const handleSelectLesson = useCallback((lessonId: string, startStep = 0) => {
    setActiveLessonId(lessonId);
    setStepIndex(startStep);
    setActiveView('learn');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleCompleteLesson = useCallback((lessonId: string) => {
    setCompletedLessonIds((prev) => (prev.includes(lessonId) ? prev : [...prev, lessonId]));
  }, []);

  const handleMarkSolved = useCallback((questionId: string) => {
    setSolvedPracticeIds((prev) => (prev.includes(questionId) ? prev : [...prev, questionId]));
  }, []);

  const handleTryInLab = useCallback((cmd: string) => {
    setPendingLabCommand(cmd);
    setActiveView('lab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const navItems: { id: AppView; label: string }[] = [
    { id: 'learn', label: 'Learn' },
    { id: 'lab', label: 'CLI Lab' },
    { id: 'practice', label: 'Practice' },
    { id: 'cheatsheets', label: 'Cheatsheets' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar — Strict 3-zone architectural header */}
      <header className="sticky top-0 z-40 h-[57px] px-4 lg:px-6 bg-[var(--bg-canvas)]/95 backdrop-blur border-b border-[var(--border-hairline)] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark (+ mobile drawer button in Learn view) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeView === 'learn' && (
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-[var(--border-hairline)] text-[var(--text-primary)] cursor-pointer"
              aria-label="Open course syllabus"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('learn');
            }}
            className="inline-flex items-center gap-2.5 text-base font-mono font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              aria-hidden="true"
              className="shrink-0"
            >
              <polygon
                points="14,3 25,8.5 14,14 3,8.5"
                fill="#C9E4FA"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <polygon
                points="3,8.5 14,14 14,24.5 3,19"
                fill="#C8E6B0"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
              <polygon
                points="25,8.5 14,14 14,24.5 25,19"
                fill="#F7D89C"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            Docker Studio
          </a>
        </div>

        {/* Zone 2: 4 Clean Single-Line Navigation Links (desktop & tablet) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3 py-1.5 rounded-lg text-sm font-mono font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border-[1.5px] border-[var(--border-ink)] shadow-[0_2px_0_var(--border-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline underline-offset-4'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search + Always-Visible Night View Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-ink)] bg-[var(--bg-elevated)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Search Docker lessons and commands"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Search lessons & commands…</span>
            <span className="hidden sm:inline xl:hidden">Search</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 rounded text-[10px] bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-hairline)]">
              Ctrl K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] hover:border-[var(--border-ink)] bg-[var(--bg-elevated)] text-xs font-mono font-semibold text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={isDark ? 'Switch to day view' : 'Switch to night view'}
            title={isDark ? 'Switch to day view' : 'Switch to night view'}
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-[#F7D89C]" /> : <Moon className="w-3.5 h-3.5" />}
            <span>{isDark ? 'Day' : 'Night'}</span>
          </button>
        </div>
      </header>

      {/* Clean non-sticky mobile navigation bar (< md) so sticky header stays < 7% height and zero items clip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden px-3 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] grid grid-cols-4 gap-1.5"
      >
        {navItems.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveView(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`px-2 py-2 rounded-lg text-xs font-mono font-semibold text-center whitespace-nowrap truncate cursor-pointer ${
                isActive
                  ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border border-[var(--border-ink)]'
                  : 'text-[var(--text-secondary)] bg-[var(--bg-elevated)] border border-[var(--border-hairline)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Main Workspace Area */}
      {activeView === 'learn' && (
        <div className="flex-1 flex min-w-0">
          <CourseSidebar
            modules={COURSE_MODULES}
            activeLessonId={activeLesson.id}
            completedLessonIds={completedLessonIds}
            progress={progress}
            isDark={isDark}
            onToggleTheme={() => setIsDark((d) => !d)}
            onSelectLesson={(id) => handleSelectLesson(id, 0)}
            mobileOpen={mobileMenuOpen}
            onCloseMobile={() => setMobileMenuOpen(false)}
          />
          <LessonWorkspace
            module={activeModule}
            lesson={activeLesson}
            stepIndex={stepIndex}
            isCompleted={completedLessonIds.includes(activeLesson.id)}
            nextLesson={nextLesson}
            readingMode={readingMode}
            onChangeReadingMode={setReadingMode}
            onSelectStep={setStepIndex}
            onCompleteLesson={handleCompleteLesson}
            onSelectLesson={(id) => handleSelectLesson(id, 0)}
            onTryInLab={handleTryInLab}
          />
        </div>
      )}

      {activeView === 'lab' && (
        <SandboxLabView
          initialCommand={pendingLabCommand}
          onConsumeInitialCommand={() => setPendingLabCommand(undefined)}
        />
      )}

      {activeView === 'practice' && (
        <PracticeView
          solvedIds={solvedPracticeIds}
          onMarkSolved={handleMarkSolved}
          onResetPractice={() => setSolvedPracticeIds([])}
        />
      )}

      {activeView === 'cheatsheets' && (
        <CheatsheetsView
          completedLessonIds={completedLessonIds}
          onSelectLesson={(id) => handleSelectLesson(id, 0)}
          onTryInLab={handleTryInLab}
        />
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLessonStep={(lessonId, sIdx) => handleSelectLesson(lessonId, sIdx)}
        onRunCommand={(cmd) => handleTryInLab(cmd)}
      />
    </div>
  );
}
