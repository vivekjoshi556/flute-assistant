import { useCallback, useEffect, useState } from 'react'
import type { PracticeSession } from '../types'
import type { CurriculumGoal, CurriculumState } from '../curriculum/types'
import { EMPTY_CURRICULUM_STATE, emptyGoalProgress } from '../curriculum/types'
import {
  recordSessionInCurriculum,
  submitSelfAssessment,
  markManualMastery,
  flagForRevision,
  archiveGoal,
  updateSettings,
  recordAssessmentScore,
  goalStatus,
  masteryProgress,
  availableGoals,
  masteredGoals,
  lockedGoals,
  goalsNeedingRevision,
  phaseProgress,
  trackProgress,
  overallProgress,
  currentPhase,
  unlockedByGoal,
  type MasteryProgress,
} from '../curriculum/engine'
import { CURRICULUM_GOALS } from '../curriculum/index'

const CURRICULUM_KEY = 'bansuri-curriculum'

function loadCurriculum(): CurriculumState {
  try {
    const raw = localStorage.getItem(CURRICULUM_KEY)
    if (!raw) return EMPTY_CURRICULUM_STATE
    const parsed = JSON.parse(raw) as Partial<CurriculumState>
    return {
      goals: parsed.goals ?? {},
      minutesPerDay: parsed.minutesPerDay ?? 30,
      practiceDaysPerWeek: parsed.practiceDaysPerWeek ?? 6,
      assessmentComplete: parsed.assessmentComplete ?? false,
      archived: parsed.archived ?? [],
    }
  } catch {
    return EMPTY_CURRICULUM_STATE
  }
}

export interface GoalStatusInfo {
  status: ReturnType<typeof goalStatus>
  progress: MasteryProgress
  goal: CurriculumGoal
}

export interface UseCurriculumReturn {
  state: CurriculumState
  /** Record a finished practice session into curriculum progress. */
  recordSession: (session: PracticeSession) => void
  /** Submit a self-assessment rubric for a goal. */
  submitAssessment: (goalId: string, affirmed: boolean[], note?: string) => void
  /** Manual mastery override — recorded separately from demonstrated mastery. */
  setManualMastery: (goalId: string, mastered: boolean) => void
  /** Toggle revision flag on a mastered goal. */
  toggleRevision: (goalId: string) => void
  /** Archive/unarchive a goal. */
  toggleArchive: (goalId: string) => void
  /** Update planner settings (minutes/day, days/week). */
  updatePlannerSettings: (patch: { minutesPerDay?: number; practiceDaysPerWeek?: number }) => void
  /** Mark initial assessment complete. */
  completeAssessment: () => void
  /** Feed a machine-scored assessment result into a goal's progress. */
  recordAssessmentScore: (goalId: string, score: number) => void

  // Queries
  statusFor: (goal: CurriculumGoal) => GoalStatusInfo
  available: CurriculumGoal[]
  mastered: CurriculumGoal[]
  locked: CurriculumGoal[]
  needsRevision: CurriculumGoal[]
  phaseProgressFor: (phase: string) => { done: number; total: number }
  trackProgressFor: (track: string) => { done: number; total: number }
  overall: { done: number; total: number; percent: number }
  currentPhaseId: string
  unlocksFor: (goalId: string) => CurriculumGoal[]
  allGoals: CurriculumGoal[]
}

export function useCurriculumProgress(): UseCurriculumReturn {
  const [state, setState] = useState<CurriculumState>(loadCurriculum)

  useEffect(() => {
    try {
      localStorage.setItem(CURRICULUM_KEY, JSON.stringify(state))
    } catch {
      // storage full/unavailable — curriculum progress is best-effort
    }
  }, [state])

  const recordSession = useCallback((session: PracticeSession) => {
    setState((prev) => recordSessionInCurriculum(prev, session))
  }, [])

  const submitAssessment = useCallback((goalId: string, affirmed: boolean[], note?: string) => {
    setState((prev) => submitSelfAssessment(prev, goalId, affirmed, note))
  }, [])

  const setManualMastery = useCallback((goalId: string, mastered: boolean) => {
    setState((prev) => markManualMastery(prev, goalId, mastered))
  }, [])

  const toggleRevision = useCallback((goalId: string) => {
    setState((prev) => flagForRevision(prev, goalId))
  }, [])

  const toggleArchive = useCallback((goalId: string) => {
    setState((prev) => archiveGoal(prev, goalId))
  }, [])

  const updatePlannerSettings = useCallback((patch: { minutesPerDay?: number; practiceDaysPerWeek?: number }) => {
    setState((prev) => updateSettings(prev, patch))
  }, [])

  const completeAssessment = useCallback(() => {
    setState((prev) => updateSettings(prev, { assessmentComplete: true }))
  }, [])

  const recordAssessmentScoreCb = useCallback((goalId: string, score: number) => {
    setState((prev) => recordAssessmentScore(prev, goalId, score))
  }, [])

  return {
    state,
    recordSession,
    submitAssessment,
    setManualMastery,
    toggleRevision,
    toggleArchive,
    updatePlannerSettings,
    completeAssessment,
    recordAssessmentScore: recordAssessmentScoreCb,

    statusFor: (goal) => ({
      status: goalStatus(state, goal),
      progress: masteryProgress(goal, state.goals[goal.id] ?? emptyGoalProgress()),
      goal,
    }),
    available: availableGoals(state),
    mastered: masteredGoals(state),
    locked: lockedGoals(state),
    needsRevision: goalsNeedingRevision(state),
    phaseProgressFor: (phase) => phaseProgress(state, phase),
    trackProgressFor: (track) => trackProgress(state, track),
    overall: overallProgress(state),
    currentPhaseId: currentPhase(state),
    unlocksFor: (goalId) => unlockedByGoal(state, goalId),
    allGoals: CURRICULUM_GOALS,
  }
}
