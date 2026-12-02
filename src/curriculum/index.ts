import type { CurriculumGoal } from './types'
import { ASSESSMENT_GOALS } from './goals-phase0'
import { FUNDAMENTALS_GOALS } from './goals-fundamentals'
import { ALANKAR_GOALS } from './goals-alankars'
import { BREATH_GOALS } from './goals-breath'
import { TAAL_GOALS } from './goals-taal'
import { THEORY_GOALS } from './goals-theory'
import { RAGA_GOALS } from './goals-ragas'
import { ORNAMENT_GOALS } from './goals-ornaments'
import { REPERTOIRE_GOALS } from './goals-repertoire'
import { LISTENING_GOALS } from './goals-listening'
import { IMPROVISATION_GOALS } from './goals-improvisation'

export const CURRICULUM_GOALS: CurriculumGoal[] = [
  ...ASSESSMENT_GOALS,
  ...FUNDAMENTALS_GOALS,
  ...ALANKAR_GOALS,
  ...BREATH_GOALS,
  ...TAAL_GOALS,
  ...THEORY_GOALS,
  ...RAGA_GOALS,
  ...ORNAMENT_GOALS,
  ...REPERTOIRE_GOALS,
  ...LISTENING_GOALS,
  ...IMPROVISATION_GOALS,
]

const GOAL_MAP = new Map(CURRICULUM_GOALS.map((g) => [g.id, g]))

export function getGoalById(id: string): CurriculumGoal | undefined {
  return GOAL_MAP.get(id)
}

export function goalsByTrack(track: string): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => g.track === track)
}

export function goalsByPhase(phase: string): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => g.phase === phase)
}

// Sanity check (dev only): warn about dangling prerequisites
if (import.meta.env.DEV) {
  const ids = new Set(CURRICULUM_GOALS.map((g) => g.id))
  for (const g of CURRICULUM_GOALS) {
    for (const p of g.prerequisites) {
      if (!ids.has(p)) {
        console.warn(`[curriculum] ${g.id} has unknown prerequisite: ${p}`)
      }
    }
  }
}
