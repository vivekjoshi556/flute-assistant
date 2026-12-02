import type { PracticeSession } from '../types'
import type { CourseTarget } from '../music/course'
import type {
  CurriculumGoal,
  CurriculumState,
  GoalProgress,
  GoalStatus,
} from './types'
import { emptyGoalProgress } from './types'
import { CURRICULUM_GOALS, getGoalById } from './index'

// ─── Session → goal matching ─────────────────────────────────────────────────

function targetMatchesGoal(goal: CurriculumGoal, session: PracticeSession): boolean {
  return goal.targets.some((t) => targetMatchesSession(t, session))
}

function targetMatchesSession(target: CourseTarget, session: PracticeSession): boolean {
  switch (target.kind) {
    case 'sargam':
      return session.mode === 'sargam' && session.sargamId === target.id
    case 'alankar':
      return session.mode === 'alankar' && session.alankarId === target.id
    case 'exercise':
      return session.mode === 'exercise' && session.exerciseId === target.id
    case 'guided':
      return session.mode === 'guided' && session.guidedType === target.id
    case 'scale':
      return session.mode === 'scale' && session.scaleDirection === target.id
    case 'difficult-notes':
      return session.mode === 'difficult-notes'
    case 'free':
      return session.mode === 'free'
  }
}

function sessionScore(session: PracticeSession): number {
  return (
    session.sargamScore ??
    session.alankarScore ??
    session.exerciseScore ??
    session.averageAccuracy
  )
}

// ─── Mastery evaluation ───────────────────────────────────────────────────────

export interface MasteryProgress {
  /** 0-100 estimate of how close the goal is to mastered. */
  percent: number
  /** Human-readable reasons mastery is not yet met. */
  blockers: string[]
  /** Criteria breakdown for display. */
  details: { label: string; met: boolean; current: string; required: string }[]
}

function dateStr(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10)
}

/** Evaluate machine-assessed (score) criteria for a goal. */
export function scoreMasteryProgress(
  goal: CurriculumGoal,
  progress: GoalProgress,
): { percent: number; details: MasteryProgress['details'] } {
  const criteria = goal.mastery.score ?? { minScore: 80, minSessions: 3, minDates: 3 }
  const minScore = criteria.minScore ?? 80
  const minSessions = criteria.minSessions ?? 3
  const minDates = criteria.minDates ?? 3

  const avgScore =
    progress.recentScores.length > 0
      ? progress.recentScores.reduce((a, b) => a + b, 0) / progress.recentScores.length
      : 0
  const scoredSessions = progress.recentScores.length
  const distinctDates = new Set(progress.dates).size

  const scoreMet =
    scoredSessions >= minSessions && avgScore >= minScore && distinctDates >= minDates

  const details: MasteryProgress['details'] = [
    {
      label: 'Sessions',
      met: scoredSessions >= minSessions,
      current: `${scoredSessions}`,
      required: `${minSessions}+`,
    },
    {
      label: 'Distinct days',
      met: distinctDates >= minDates,
      current: `${distinctDates}`,
      required: `${minDates}+`,
    },
    {
      label: 'Avg score',
      met: avgScore >= minScore,
      current: avgScore > 0 ? `${avgScore.toFixed(0)}%` : '—',
      required: `${minScore}%+`,
    },
  ]

  // Rough percent: weighted by the three criteria
  const parts = [
    Math.min(1, scoredSessions / minSessions),
    Math.min(1, distinctDates / minDates),
    Math.min(1, avgScore / minScore),
  ]
  const percent = Math.round((parts[0] * 0.3 + parts[1] * 0.3 + parts[2] * 0.4) * 100)

  return { percent: scoreMet ? 100 : percent, details }
}

/** Evaluate self-assessment criteria. */
export function selfMasteryProgress(
  goal: CurriculumGoal,
  progress: GoalProgress,
): { percent: number; details: MasteryProgress['details'] } {
  const rubric = goal.mastery.rubric ?? []
  if (rubric.length === 0) {
    return { percent: progress.selfAssessments.length > 0 ? 50 : 0, details: [] }
  }

  // Latest self-assessment: count affirmed items
  const latest = progress.selfAssessments[progress.selfAssessments.length - 1]
  const affirmedCount = latest ? latest.affirmed.filter(Boolean).length : 0
  const allMet = latest ? latest.affirmed.every(Boolean) && latest.affirmed.length === rubric.length : false

  const details: MasteryProgress['details'] = rubric.map((item, i) => ({
    label: item,
    met: latest ? latest.affirmed[i] === true : false,
    current: latest ? (latest.affirmed[i] ? '✓' : '✗') : '—',
    required: 'affirmed',
  }))

  return {
    percent: allMet ? 100 : Math.round((affirmedCount / rubric.length) * 100),
    details,
  }
}

/** Full mastery evaluation for any goal. */
export function masteryProgress(goal: CurriculumGoal, progress: GoalProgress): MasteryProgress {
  const kind = goal.mastery.kind
  const details: MasteryProgress['details'] = []
  let percent = 0

  if (kind === 'score' || kind === 'mixed') {
    const s = scoreMasteryProgress(goal, progress)
    details.push(...s.details)
    percent = s.percent
  }

  if (kind === 'self' || kind === 'mixed') {
    const self = selfMasteryProgress(goal, progress)
    details.push(...self.details)
    if (kind === 'mixed') {
      percent = Math.round((percent + self.percent) / 2)
    } else {
      percent = self.percent
    }
  }

  if (kind === 'manual') {
    percent = progress.manualMastered ? 100 : 0
    details.push({
      label: 'Manual confirmation',
      met: progress.manualMastered,
      current: progress.manualMastered ? 'confirmed' : 'pending',
      required: 'confirmed',
    })
  }

  const blockers: string[] = []
  if (progress.sessions === 0 && !progress.manualMastered && progress.selfAssessments.length === 0) {
    blockers.push('No practice evidence yet')
  }
  for (const d of details) {
    if (!d.met) blockers.push(d.label)
  }

  return { percent, blockers, details }
}

// ─── Goal status ─────────────────────────────────────────────────────────────

const REVISION_DAYS = 30 // mastered goals not practiced in 30 days → needs revision

export function goalStatus(state: CurriculumState, goal: CurriculumGoal): GoalStatus {
  if (state.archived.includes(goal.id)) return 'archived'

  const progress = state.goals[goal.id] ?? emptyGoalProgress()

  // Ongoing goals never fully "master" — they cycle between in-progress and mastered-ish
  if (goal.ongoing) {
    return progress.sessions > 0 || progress.selfAssessments.length > 0 ? 'in-progress' : 'available'
  }

  // Manual override counts as mastered but is flagged separately
  if (progress.manualMastered) return 'mastered'

  // Check prerequisites
  const prereqsMet = goal.prerequisites.every((pid) => {
    const p = getGoalById(pid)
    if (!p) return true // unknown prereq — don't block
    if (p.ongoing) return true // ongoing goals don't gate
    const pp = state.goals[pid] ?? emptyGoalProgress()
    return pp.manualMastered || isMastered(p, pp)
  })

  if (!prereqsMet) return 'locked'

  // Check if already mastered by criteria
  if (isMastered(goal, progress)) {
    // Check for deterioration: mastered but not practiced recently
    if (progress.lastDate) {
      const daysSince = Math.floor(
        (Date.now() - new Date(progress.lastDate).getTime()) / 86400000,
      )
      if (daysSince > REVISION_DAYS) return 'needs-revision'
    }
    return 'mastered'
  }

  // Check if assessment-ready (enough evidence)
  const mp = masteryProgress(goal, progress)
  const hasEvidence = progress.sessions > 0 || progress.selfAssessments.length > 0

  if (hasEvidence && mp.percent >= 70) return 'assessment-ready'
  if (hasEvidence) return 'in-progress'
  return 'available'
}

function isMastered(goal: CurriculumGoal, progress: GoalProgress): boolean {
  const kind = goal.mastery.kind

  if (kind === 'score' || kind === 'mixed') {
    const criteria = goal.mastery.score ?? { minScore: 80, minSessions: 3, minDates: 3 }
    const minScore = criteria.minScore ?? 80
    const minSessions = criteria.minSessions ?? 3
    const minDates = criteria.minDates ?? 3
    const avgScore =
      progress.recentScores.length > 0
        ? progress.recentScores.reduce((a, b) => a + b, 0) / progress.recentScores.length
        : 0
    const scoredSessions = progress.recentScores.length
    const distinctDates = new Set(progress.dates).size
    const scoreMet =
      scoredSessions >= minSessions && avgScore >= minScore && distinctDates >= minDates

    if (kind === 'score') return scoreMet

    // mixed: also need self-assessment
    const rubric = goal.mastery.rubric ?? []
    const latest = progress.selfAssessments[progress.selfAssessments.length - 1]
    const selfMet = latest ? latest.affirmed.every(Boolean) && latest.affirmed.length === rubric.length : false
    return scoreMet && selfMet
  }

  if (kind === 'self') {
    const rubric = goal.mastery.rubric ?? []
    const latest = progress.selfAssessments[progress.selfAssessments.length - 1]
    return latest ? latest.affirmed.every(Boolean) && latest.affirmed.length === rubric.length : false
  }

  if (kind === 'manual') {
    return progress.manualMastered
  }

  return false
}

// ─── State updates ───────────────────────────────────────────────────────────

export function recordSessionInCurriculum(
  state: CurriculumState,
  session: PracticeSession,
): CurriculumState {
  const today = dateStr()
  const goals = { ...state.goals }
  const score = sessionScore(session)

  for (const goal of CURRICULUM_GOALS) {
    if (!targetMatchesGoal(goal, session)) continue

    const prev = goals[goal.id] ?? emptyGoalProgress()
    const dates = prev.dates.includes(today) ? prev.dates : [...prev.dates, today]

    goals[goal.id] = {
      ...prev,
      sessions: prev.sessions + 1,
      dates,
      scoreSum: prev.scoreSum + score,
      scoreCount: prev.scoreCount + 1,
      bestScore: Math.max(prev.bestScore, score),
      recentScores: [...prev.recentScores, score].slice(-12),
      lastDate: today,
      startedAt: prev.startedAt ?? new Date().toISOString(),
    }
  }

  return { ...state, goals }
}

/** Record a machine-scored assessment result into a goal's progress.
 *  Used by the baseline/progress assessment flow — treated like a scored
 *  practice session but tagged via `viaAssessment` on the progress record. */
export function recordAssessmentScore(
  state: CurriculumState,
  goalId: string,
  score: number,
): CurriculumState {
  const today = dateStr()
  const goals = { ...state.goals }
  const prev = goals[goalId] ?? emptyGoalProgress()
  const dates = prev.dates.includes(today) ? prev.dates : [...prev.dates, today]
  goals[goalId] = {
    ...prev,
    sessions: prev.sessions + 1,
    dates,
    scoreSum: prev.scoreSum + score,
    scoreCount: prev.scoreCount + 1,
    bestScore: Math.max(prev.bestScore, score),
    recentScores: [...prev.recentScores, score].slice(-12),
    lastDate: today,
    startedAt: prev.startedAt ?? new Date().toISOString(),
  }
  return { ...state, goals }
}

export function submitSelfAssessment(
  state: CurriculumState,
  goalId: string,
  affirmed: boolean[],
  note?: string,
): CurriculumState {
  const goals = { ...state.goals }
  const prev = goals[goalId] ?? emptyGoalProgress()
  goals[goalId] = {
    ...prev,
    selfAssessments: [
      ...prev.selfAssessments,
      { date: dateStr(), affirmed, note },
    ],
  }
  return { ...state, goals }
}

export function markManualMastery(
  state: CurriculumState,
  goalId: string,
  mastered: boolean,
): CurriculumState {
  const goals = { ...state.goals }
  const prev = goals[goalId] ?? emptyGoalProgress()
  goals[goalId] = {
    ...prev,
    manualMastered: mastered,
    manualMasteredDate: mastered ? dateStr() : null,
  }
  return { ...state, goals }
}

export function flagForRevision(state: CurriculumState, goalId: string): CurriculumState {
  const goals = { ...state.goals }
  const prev = goals[goalId] ?? emptyGoalProgress()
  goals[goalId] = { ...prev, revisionFlagged: !prev.revisionFlagged }
  return { ...state, goals }
}

export function archiveGoal(state: CurriculumState, goalId: string): CurriculumState {
  const archived = state.archived.includes(goalId)
    ? state.archived.filter((id) => id !== goalId)
    : [...state.archived, goalId]
  return { ...state, archived }
}

export function updateSettings(state: CurriculumState, patch: Partial<CurriculumState>): CurriculumState {
  return { ...state, ...patch }
}

// ─── Queries ─────────────────────────────────────────────────────────────────

export function availableGoals(state: CurriculumState): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => {
    const s = goalStatus(state, g)
    return s === 'available' || s === 'in-progress' || s === 'assessment-ready'
  })
}

export function masteredGoals(state: CurriculumState): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => goalStatus(state, g) === 'mastered')
}

export function lockedGoals(state: CurriculumState): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => goalStatus(state, g) === 'locked')
}

export function goalsNeedingRevision(state: CurriculumState): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => goalStatus(state, g) === 'needs-revision')
}

export function phaseProgress(state: CurriculumState, phase: string): { done: number; total: number } {
  const goals = CURRICULUM_GOALS.filter((g) => g.phase === phase && !g.ongoing)
  return {
    done: goals.filter((g) => goalStatus(state, g) === 'mastered').length,
    total: goals.length,
  }
}

export function trackProgress(state: CurriculumState, track: string): { done: number; total: number } {
  const goals = CURRICULUM_GOALS.filter((g) => g.track === track && !g.ongoing)
  return {
    done: goals.filter((g) => goalStatus(state, g) === 'mastered').length,
    total: goals.length,
  }
}

export function overallProgress(state: CurriculumState): { done: number; total: number; percent: number } {
  const goals = CURRICULUM_GOALS.filter((g) => !g.ongoing)
  const done = goals.filter((g) => goalStatus(state, g) === 'mastered').length
  return { done, total: goals.length, percent: goals.length > 0 ? Math.round((done / goals.length) * 100) : 0 }
}

export function currentPhase(state: CurriculumState): string {
  // Find the earliest phase with unmastered goals
  const phaseOrder = ['phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5', 'phase-6']
  for (const phase of phaseOrder) {
    const goals = CURRICULUM_GOALS.filter((g) => g.phase === phase && !g.ongoing)
    const allDone = goals.every((g) => goalStatus(state, g) === 'mastered')
    if (!allDone && goals.length > 0) return phase
  }
  return 'phase-6'
}

export function unlockedByGoal(_state: CurriculumState, goalId: string): CurriculumGoal[] {
  return CURRICULUM_GOALS.filter((g) => g.prerequisites.includes(goalId))
}
