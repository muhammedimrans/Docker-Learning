import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Folder,
  FileText,
  CheckCircle2,
  Sun,
  Moon,
  X,
} from 'lucide-react';
import type { CourseModule } from '../types/course';
import type { CourseProgressSummary } from '../engine/courseProgress';

interface CourseSidebarProps {
  modules: CourseModule[];
  activeLessonId: string;
  completedLessonIds: string[];
  progress: CourseProgressSummary;
  isDark: boolean;
  onToggleTheme: () => void;
  onSelectLesson: (lessonId: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  modules,
  activeLessonId,
  completedLessonIds,
  progress,
  isDark,
  onToggleTheme,
  onSelectLesson,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    modules.forEach((m, idx) => {
      initial[m.id] = idx < 2 || m.lessons.some((l) => l.id === activeLessonId);
    });
    return initial;
  });
  const [showProgressDetails, setShowProgressDetails] = useState(false);

  const completedSet = new Set(completedLessonIds);

  const toggleModule = (modId: string) => {
    setExpandedModules((prev) => ({ ...prev, [modId]: !prev[modId] }));
  };

  const sidebarContent = (
    <aside
      aria-label="Course syllabus"
      className="w-[264px] shrink-0 flex flex-col h-full bg-[var(--bg-canvas)] border-r border-[var(--border-hairline)]"
    >
      {/* Sidebar Header */}
      <div className="px-4 py-3.5 flex items-center justify-between border-b border-[var(--border-hairline)]">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono font-bold text-[var(--text-primary)]">Course</span>
          <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
            · {progress.totalLessons} lessons
          </span>
        </div>
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Close course navigation"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Collapsible Module Tree */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {modules.map((mod) => {
          const isOpen = Boolean(expandedModules[mod.id]);
          const stats = progress.byModule[mod.id] ?? { completed: 0, total: mod.lessons.length };

          return (
            <div key={mod.id} className="select-none">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleModule(mod.id)}
                className="w-full px-2 py-2 rounded-lg flex items-center justify-between gap-2 text-left hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                  )}
                  <Folder
                    className="w-4 h-4 shrink-0"
                    style={{ color: mod.folderColor, fill: mod.folderColor, fillOpacity: 0.25 }}
                  />
                  <span className="text-xs font-mono font-semibold text-[var(--text-primary)] truncate">
                    {mod.index}. {mod.title}
                  </span>
                </span>
                <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums shrink-0">
                  {stats.completed}/{stats.total}
                </span>
              </button>

              {isOpen && (
                <ul className="mt-0.5 ml-4 pl-2.5 border-l border-[var(--border-hairline)] space-y-0.5">
                  {mod.lessons.map((lesson) => {
                    const isActive = lesson.id === activeLessonId;
                    const isDone = completedSet.has(lesson.id);
                    return (
                      <li key={lesson.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectLesson(lesson.id);
                            onCloseMobile?.();
                          }}
                          aria-current={isActive ? 'page' : undefined}
                          className={`w-full px-2.5 py-2 rounded-lg text-left flex items-center gap-2 text-xs font-mono transition-all cursor-pointer ${
                            isActive
                              ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] font-bold border-[1.5px] border-[var(--border-ink)] shadow-[0_2px_0_var(--border-ink)]'
                              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]'
                          }`}
                        >
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#1F7A38] dark:text-[#86EFAC] shrink-0" />
                          ) : (
                            <FileText className="w-3.5 h-3.5 opacity-60 shrink-0" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      {/* Bottom Progress & Theme Switcher */}
      <div className="p-3 border-t border-[var(--border-hairline)] space-y-2 bg-[var(--bg-surface)]">
        {showProgressDetails && (
          <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] space-y-1.5 max-h-[190px] overflow-y-auto">
            {modules.map((m) => {
              const s = progress.byModule[m.id] ?? { completed: 0, total: m.lessons.length };
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between text-[11px] font-mono text-[var(--text-secondary)]"
                >
                  <span className="truncate pr-2">{m.title}</span>
                  <span className="tabular-nums font-semibold text-[var(--text-primary)]">
                    {s.completed}/{s.total}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowProgressDetails((v) => !v)}
            aria-expanded={showProgressDetails}
            className="flex-1 px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-ink)] flex items-center justify-between text-xs font-mono transition-colors cursor-pointer"
          >
            <span className="font-semibold text-[var(--text-primary)]">Progress</span>
            <span className="tabular-nums text-[var(--text-secondary)]">
              {progress.completedCount} / {progress.totalLessons}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop persistent left sidebar */}
      <div className="hidden lg:block sticky top-[57px] h-[calc(100vh-57px)] shrink-0">
        {sidebarContent}
      </div>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
