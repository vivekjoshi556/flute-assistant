import type { CourseTarget } from '../music/course'
import type { MasteryCriteria, ScoreCriteria } from './types'

// ─── Compact constructors for goal definitions ───────────────────────────────

export const ex = (id: string): CourseTarget => ({ kind: 'exercise', id })
export const al = (id: string): CourseTarget => ({ kind: 'alankar', id })
export const sg = (id: string): CourseTarget => ({ kind: 'sargam', id })
export const guided = (id: 'single' | 'ascending' | 'descending' | 'random'): CourseTarget => ({
  kind: 'guided',
  id,
})
export const scale = (id: 'ascending' | 'descending'): CourseTarget => ({
  kind: 'scale',
  id,
})
export const diffNotes = (): CourseTarget => ({ kind: 'difficult-notes' })
export const freePlay = (): CourseTarget => ({ kind: 'free' })

/** Machine-assessed mastery: scored sessions over multiple days. */
export function scoreM(
  minScore = 80,
  minSessions = 3,
  minDates = 3,
  correctPerformance?: string,
): MasteryCriteria {
  const score: ScoreCriteria = { minScore, minSessions, minDates }
  return { kind: 'score', score, correctPerformance }
}

/** Self-assessed mastery: learner affirms every rubric item. */
export function selfM(rubric: string[], correctPerformance?: string): MasteryCriteria {
  return { kind: 'self', rubric, correctPerformance }
}

/** Mixed: machine evidence first, then self-assessment. */
export function mixedM(
  score: ScoreCriteria,
  rubric: string[],
  correctPerformance?: string,
): MasteryCriteria {
  return { kind: 'mixed', score, rubric, correctPerformance }
}

/** Manual mastery — learner confirms; recorded as override, not demonstrated. */
export function manualM(correctPerformance?: string): MasteryCriteria {
  return { kind: 'manual', correctPerformance }
}
