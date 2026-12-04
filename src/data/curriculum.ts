import type { CourseModule, Lesson } from '../types/course';
import { CURRICULUM_MODULES_PART_1 } from './curriculumPart1';
import { CURRICULUM_MODULES_PART_2 } from './curriculumPart2';

export const COURSE_MODULES: CourseModule[] = [
  ...CURRICULUM_MODULES_PART_1,
  ...CURRICULUM_MODULES_PART_2,
];

export const ALL_LESSONS: Lesson[] = COURSE_MODULES.flatMap((m) => m.lessons);

export function getLessonById(lessonId: string): { module: CourseModule; lesson: Lesson } {
  for (const mod of COURSE_MODULES) {
    const found = mod.lessons.find((l) => l.id === lessonId);
    if (found) {
      return { module: mod, lesson: found };
    }
  }
  return {
    module: COURSE_MODULES[0],
    lesson: COURSE_MODULES[0].lessons[0],
  };
}
