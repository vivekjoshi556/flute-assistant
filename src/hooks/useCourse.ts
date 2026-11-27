import { useCallback, useEffect, useState } from 'react'
import type { PracticeSession } from '../types'
import {
  COURSE_STEPS,
  EMPTY_COURSE_STATE,
  currentStep,
  recordSessionInCourse,
  stepProgress,
  stepStatus,
  stageProgress,
  warmupAlankarFor,
  type CourseStageId,
  type CourseState,
  type CourseStep,
  type StepStatusInfo,
} from '../music/course'

const COURSE_KEY = 'bansuri-course'

function loadCourse(): CourseState {
  try {
    const raw = localStorage.getItem(COURSE_KEY)
    if (!raw) return EMPTY_COURSE_STATE
    const parsed = JSON.parse(raw) as Partial<CourseState>
    return {
      steps: parsed.steps ?? {},
      warmup: parsed.warmup ?? { streak: 0, lastDate: null },
    }
  } catch {
    return EMPTY_COURSE_STATE
  }
}

export interface UseCourseReturn {
  state: CourseState
  /** Record a finished session into course progress. */
  recordSession: (session: PracticeSession) => void
  /** The first incomplete step — today's main suggestion. */
  todayStep: CourseStep | null
  /** Today's rotating warm-up alankar. */
  warmupAlankar: { id: string; label: string }
  warmupStreak: number
  statusFor: (step: CourseStep) => StepStatusInfo
  progressForStage: (stage: CourseStageId) => { done: number; total: number }
  completedCount: number
  totalSteps: number
}

export function useCourseProgress(): UseCourseReturn {
  const [state, setState] = useState<CourseState>(loadCourse)

  useEffect(() => {
    try {
      localStorage.setItem(COURSE_KEY, JSON.stringify(state))
    } catch {
      // storage full/unavailable — course progress is best-effort
    }
  }, [state])

  const recordSession = useCallback((session: PracticeSession) => {
    setState((prev) => recordSessionInCourse(prev, session).state)
  }, [])

  const todayStep = currentStep(state)
  const warmupAlankar = warmupAlankarFor()

  return {
    state,
    recordSession,
    todayStep,
    warmupAlankar,
    warmupStreak: state.warmup.streak,
    statusFor: (step) => stepStatus(state, step, step.id === todayStep?.id),
    progressForStage: (stage) => stageProgress(state, stage),
    completedCount: COURSE_STEPS.filter((s) => stepProgress(state, s.id).checkpointPassed).length,
    totalSteps: COURSE_STEPS.filter((s) => !s.ongoing).length,
  }
}
