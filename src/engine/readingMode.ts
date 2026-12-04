import type { LessonStep, ReadingMode } from '../types/course';
import { SIMPLE_EXPLANATIONS } from '../data/simpleExplanations';

export interface ResolvedStepContent {
  title: string;
  paragraphs: string[];
  exampleTitle?: string;
  exampleBody?: string;
  calloutTitle: string;
  calloutBody: string;
}

export function resolveStepCopy(
  step: LessonStep,
  mode: ReadingMode
): ResolvedStepContent {
  if (mode === 'simple') {
    const simple = SIMPLE_EXPLANATIONS[step.id];
    if (simple) {
      return {
        title: simple.title,
        paragraphs: simple.paragraphs,
        exampleTitle: simple.exampleTitle,
        exampleBody: simple.exampleBody,
        calloutTitle: simple.calloutTitle,
        calloutBody: simple.calloutBody,
      };
    }
  }

  return {
    title: step.title,
    paragraphs: step.paragraphs,
    calloutTitle: step.calloutTitle,
    calloutBody: step.calloutBody,
  };
}
