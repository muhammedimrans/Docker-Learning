import React, { useMemo, useState } from 'react';
import { Copy, Check, Terminal, BookOpen, CheckCircle2, ArrowRight, Search } from 'lucide-react';
import { CHEATSHEET_COMMANDS } from '../data/cheatsheetsAndPractice';
import { COURSE_MODULES } from '../data/curriculum';
import type { CheatsheetCommand } from '../types/course';

interface CheatsheetsViewProps {
  completedLessonIds: string[];
  onSelectLesson: (lessonId: string) => void;
  onTryInLab: (cmd: string) => void;
}

const CATEGORIES: ('All' | CheatsheetCommand['category'])[] = [
  'All',
  'Containers',
  'Images & BuildKit',
  'Volumes & Storage',
  'Networking',
  'Docker Compose',
  'Security & Internals',
];

export const CheatsheetsView: React.FC<CheatsheetsViewProps> = ({
  completedLessonIds,
  onSelectLesson,
  onTryInLab,
}) => {
  const [activeTab, setActiveTab] = useState<'commands' | 'roadmap'>('commands');
  const [category, setCategory] = useState<'All' | CheatsheetCommand['category']>('All');
  const [filterText, setFilterText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const completedSet = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);

  const filteredCommands = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return CHEATSHEET_COMMANDS.filter((c) => {
      const catOk = category === 'All' || c.category === category;
      const textOk =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.command.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [category, filterText]);

  const handleCopy = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <main className="flex-1 min-w-0 p-4 lg:p-6 max-w-[1260px] mx-auto w-full flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono text-[var(--text-muted)]">
            Grounded in Official Docker Documentation
          </div>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)]">
            Docker Cheatsheets & Roadmap
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            Production-ready CLI commands, flags, Compose patterns, and the complete Beginner-to-Advanced curriculum map.
          </p>
        </div>

        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]">
          <button
            type="button"
            onClick={() => setActiveTab('commands')}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'commands'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            Command Reference
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('roadmap')}
            className={`px-3.5 py-2 rounded-lg text-xs font-mono font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'roadmap'
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] border border-[var(--border-hairline)]'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Curriculum Roadmap
          </button>
        </div>
      </div>

      {activeTab === 'commands' ? (
        <>
          {/* Category Filter & Search */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    category === cat
                      ? 'bg-[var(--accent-sage)] text-[var(--accent-sage-text)] border-[var(--border-ink)]'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] border-[var(--border-hairline)] hover:border-[var(--border-ink)]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative min-w-[220px] flex-1 sm:flex-initial">
              <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
              <label htmlFor="cheatsheet-filter" className="sr-only">
                Filter Docker commands
              </label>
              <input
                id="cheatsheet-filter"
                type="text"
                value={filterText}
                onChange={(e) => setFilterText(e.target.value)}
                placeholder="Filter commands or flags…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg text-xs font-mono bg-[var(--bg-elevated)] border border-[var(--border-hairline)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--border-ink)]"
              />
            </div>
          </div>

          {/* Commands Grid */}
          {filteredCommands.length === 0 ? (
            <div className="notebook-card rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
              No commands matched “{filterText}”. Try searching for <code>volume</code>, <code>buildx</code>, or <code>compose</code>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCommands.map((item) => (
                <article
                  key={item.id}
                  className="notebook-card rounded-2xl p-4 bg-[var(--bg-elevated)] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="text-[11px] font-mono text-[var(--text-muted)]">
                      {item.category}
                    </div>
                    <h2 className="mt-0.5 text-sm font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                    <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <pre className="p-3 rounded-xl bg-[#191816] text-[#E6DDD1] text-xs font-mono overflow-x-auto">
                      <code>$ {item.command}</code>
                    </pre>

                    {item.flags && item.flags.length > 0 && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] font-mono text-[var(--text-secondary)]">
                        {item.flags.map((f) => (
                          <span key={f.flag}>
                            <strong className="text-[var(--text-primary)]">{f.flag}</strong>: {f.meaning}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] font-mono text-[var(--text-muted)] truncate max-w-[200px]">
                        {item.docRef}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.command)}
                          className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <Check className="w-3 h-3 text-[#15803D]" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                          {copiedId === item.id ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onTryInLab(item.command)}
                          className="px-2.5 py-1 rounded-md border border-[var(--border-hairline)] hover:border-[var(--border-ink)] text-xs font-mono text-[var(--text-primary)] bg-[var(--bg-surface)] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Terminal className="w-3 h-3" />
                          Lab
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Complete Beginner-to-Advanced Curriculum Sitemap */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COURSE_MODULES.map((mod) => (
            <section
              key={mod.id}
              className="notebook-card rounded-2xl p-5 bg-[var(--bg-elevated)] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)]">
                <span>
                  Module {mod.index} · {mod.difficulty}
                </span>
                <span className="tabular-nums">{mod.lessons.length} lessons</span>
              </div>

              <div>
                <h2 className="text-lg font-bold text-[var(--text-primary)]">
                  {mod.index}. {mod.title}
                </h2>
                <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                  {mod.summary}
                </p>
              </div>

              <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] pt-1">
                {mod.lessons.map((lesson) => {
                  const done = completedSet.has(lesson.id);
                  return (
                    <li key={lesson.id} className="py-2 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className="text-left flex items-center gap-2 group min-w-0 flex-1 cursor-pointer"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            done ? 'text-[#2F7D4A]' : 'text-[var(--border-hairline)]'
                          }`}
                        />
                        <span className="text-sm font-medium text-[var(--text-primary)] group-hover:underline truncate">
                          {lesson.title}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectLesson(lesson.id)}
                        className="text-xs font-mono text-[var(--text-muted)] hover:text-[var(--text-primary)] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                        aria-label={`Open lesson ${lesson.title}`}
                      >
                        <span>{lesson.durationMin}m</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
};
