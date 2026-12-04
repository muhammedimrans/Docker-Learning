import type {
  CheatsheetCommand,
  CourseModule,
  Lesson,
  PracticeQuestion,
} from '../types/course';

export interface CourseProgressSummary {
  totalLessons: number;
  completedCount: number;
  percentComplete: number;
  byModule: Record<string, { completed: number; total: number }>;
}

export function calculateCourseProgress(
  modules: CourseModule[],
  completedLessonIds: string[]
): CourseProgressSummary {
  const completedSet = new Set(completedLessonIds);
  let totalLessons = 0;
  let completedCount = 0;
  const byModule: Record<string, { completed: number; total: number }> = {};

  for (const mod of modules) {
    let modDone = 0;
    for (const lesson of mod.lessons) {
      totalLessons++;
      if (completedSet.has(lesson.id)) {
        modDone++;
        completedCount++;
      }
    }
    byModule[mod.id] = { completed: modDone, total: mod.lessons.length };
  }

  return {
    totalLessons,
    completedCount,
    percentComplete: totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100),
    byModule,
  };
}

export function getNextLesson(modules: CourseModule[], currentLessonId: string): Lesson | null {
  const flat: Lesson[] = modules.flatMap((m) => m.lessons);
  const idx = flat.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx + 1 >= flat.length) {
    return null;
  }
  return flat[idx + 1];
}

export interface SearchHit {
  id: string;
  kind: 'lesson' | 'step' | 'command';
  title: string;
  subtitle: string;
  lessonId?: string;
  stepIndex?: number;
  commandText?: string;
}

export function searchCourseContent(
  query: string,
  modules: CourseModule[],
  cheatsheets: CheatsheetCommand[]
): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return modules.slice(0, 4).flatMap((m) =>
      m.lessons.slice(0, 2).map((l) => ({
        id: `lesson-${l.id}`,
        kind: 'lesson' as const,
        title: l.title,
        subtitle: `${m.index}. ${m.title} · ${l.difficulty}`,
        lessonId: l.id,
        stepIndex: 0,
      }))
    );
  }

  const hits: SearchHit[] = [];

  for (const mod of modules) {
    for (const lesson of mod.lessons) {
      const lessonHaystack = `${mod.title} ${lesson.title} ${lesson.subtitle} ${lesson.learningObjectives.join(' ')}`.toLowerCase();
      if (lessonHaystack.includes(q)) {
        hits.push({
          id: `lesson-${lesson.id}`,
          kind: 'lesson',
          title: lesson.title,
          subtitle: `${mod.index}. ${mod.title} · ${lesson.steps.length} steps`,
          lessonId: lesson.id,
          stepIndex: 0,
        });
      }

      lesson.steps.forEach((step, idx) => {
        const stepHaystack = `${step.title} ${step.shortLabel} ${step.command ?? ''} ${step.paragraphs.join(' ')} ${step.calloutBody}`.toLowerCase();
        if (stepHaystack.includes(q)) {
          hits.push({
            id: `step-${lesson.id}-${step.id}`,
            kind: 'step',
            title: `${lesson.title} — ${step.title}`,
            subtitle: `Step ${idx + 1} · ${step.phase}`,
            lessonId: lesson.id,
            stepIndex: idx,
          });
        }
      });
    }
  }

  for (const cmd of cheatsheets) {
    const cmdHaystack = `${cmd.title} ${cmd.command} ${cmd.description} ${cmd.category}`.toLowerCase();
    if (cmdHaystack.includes(q)) {
      hits.push({
        id: `cmd-${cmd.id}`,
        kind: 'command',
        title: cmd.command,
        subtitle: `Cheatsheet · ${cmd.category} · ${cmd.title}`,
        commandText: cmd.command,
      });
    }
  }

  return hits.slice(0, 14);
}

export function validateCommandDrill(question: PracticeQuestion, userInput: string): boolean {
  const normalized = userInput.trim().replace(/\s+/g, ' ').toLowerCase();
  if (!normalized || !question.acceptedPatterns || question.acceptedPatterns.length === 0) {
    return false;
  }
  return question.acceptedPatterns.every((pattern) => {
    const alternatives = pattern.toLowerCase().split('|');
    return alternatives.some((alt) => normalized.includes(alt.trim()));
  });
}
