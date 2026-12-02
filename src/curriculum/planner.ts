import type { CurriculumGoal, CurriculumState, GoalStatus } from './types'
import { TRACKS } from './types'
import { CURRICULUM_GOALS, getGoalById } from './index'
import { goalStatus } from './engine'
import { targetPath } from '../music/course'

// ─── Weekly Practice Plan Generator ──────────────────────────────────────────
// Builds a balanced plan from the learner's CURRENT position — never a fixed
// template. Longer practice time gets distributed, not rushed.

export interface PlanItem {
  goalId: string | null
  title: string
  track: string
  icon: string
  kind: 'focus' | 'review' | 'listening' | 'warmup' | 'rest'
  minutes: number
  /** Where to practice this — course target path or curriculum screen. */
  path: string
  note?: string
}

export interface DayPlan {
  day: string
  label: string
  items: PlanItem[]
  totalMinutes: number
  isRestDay: boolean
}

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const STATUS_PRIORITY: Record<GoalStatus, number> = {
  'assessment-ready': 0,
  'in-progress': 1,
  'needs-revision': 2,
  'available': 3,
  mastered: 4,
  locked: 5,
  archived: 6,
}

function goalPracticePath(goal: CurriculumGoal): string {
  // If the goal has a primary target, deep-link into practice; else the goal detail.
  const primary = goal.targets[0]
  if (primary) return targetPath(primary)
  return `/curriculum/goal/${goal.id}`
}

/** Focus goals for this week: in-progress and assessment-ready first, then
 *  available goals — capped per track to keep the week balanced. */
function pickFocusGoals(state: CurriculumState, maxGoals: number): CurriculumGoal[] {
  const candidates = CURRICULUM_GOALS
    .map((g) => ({ goal: g, status: goalStatus(state, g) }))
    .filter(({ status }) =>
      status === 'in-progress' ||
      status === 'assessment-ready' ||
      status === 'needs-revision' ||
      status === 'available',
    )
    .filter(({ goal }) => !goal.ongoing)
    .sort((a, b) => {
      const sp = STATUS_PRIORITY[a.status] - STATUS_PRIORITY[b.status]
      if (sp !== 0) return sp
      // Phase order as secondary sort
      const phaseOrder = ['phase-0', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'phase-5', 'phase-6']
      const pp = phaseOrder.indexOf(a.goal.phase) - phaseOrder.indexOf(b.goal.phase)
      if (pp !== 0) return pp
      return a.goal.title.localeCompare(b.goal.title)
    })
    .map(({ goal }) => goal)

  // Round-robin across tracks so one track can't dominate
  const byTrack = new Map<string, CurriculumGoal[]>()
  for (const g of candidates) {
    const arr = byTrack.get(g.track) ?? []
    arr.push(g)
    byTrack.set(g.track, arr)
  }

  const picked: CurriculumGoal[] = []
  const trackCap = new Map<string, number>()
  let progressed = true
  while (picked.length < maxGoals && progressed) {
    progressed = false
    for (const track of TRACKS) {
      if (picked.length >= maxGoals) break
      const queue = byTrack.get(track.id)
      if (!queue || queue.length === 0) continue
      const used = trackCap.get(track.id) ?? 0
      const cap = track.id === 'fundamentals' || track.id === 'breath' ? 3 : 2
      if (used >= cap) continue
      const next = queue.shift()!
      picked.push(next)
      trackCap.set(track.id, used + 1)
      progressed = true
    }
  }
  return picked
}

/** Review goals: mastered goals practiced longest ago (spaced repetition). */
function pickReviewGoals(state: CurriculumState, count: number): CurriculumGoal[] {
  const mastered = CURRICULUM_GOALS.filter((g) => {
    const s = goalStatus(state, g)
    return s === 'mastered' || s === 'needs-revision'
  })
  return mastered
    .map((g) => ({ goal: g, last: state.goals[g.id]?.lastDate ?? '1970-01-01' }))
    .sort((a, b) => a.last.localeCompare(b.last))
    .slice(0, count)
    .map(({ goal }) => goal)
}

/** Listening goals for ear-training days. */
function pickListeningGoal(state: CurriculumState): CurriculumGoal | undefined {
  return CURRICULUM_GOALS.find(
    (g) => g.track === 'listening' && ['in-progress', 'available', 'assessment-ready'].includes(goalStatus(state, g)),
  )
}

const WARMUP_GOALS = ['c-sustained-notes', 'a-shuddha-swaras', 'c-breath-awareness']

export function generateWeeklyPlan(state: CurriculumState): DayPlan[] {
  const minutesPerDay = state.minutesPerDay
  const practiceDays = Math.min(7, Math.max(1, state.practiceDaysPerWeek))

  // How many focus goals fit in a week? ~1 new focus per practice day.
  const focusCount = Math.min(8, practiceDays + 2)
  const focusGoals = pickFocusGoals(state, focusCount)
  const reviewGoals = pickReviewGoals(state, 3)
  const listeningGoal = pickListeningGoal(state)

  const days: DayPlan[] = []

  for (let i = 0; i < 7; i++) {
    const isPracticeDay = i < practiceDays
    if (!isPracticeDay) {
      days.push({
        day: DAY_NAMES[i],
        label: DAY_LABELS[i],
        items: [{
          goalId: null,
          title: 'Rest or light listening',
          track: 'rest',
          icon: '😴',
          kind: 'rest',
          minutes: 0,
          path: '/curriculum',
          note: 'Recovery is part of practice — listen to music if you like.',
        }],
        totalMinutes: 0,
        isRestDay: true,
      })
      continue
    }

    const items: PlanItem[] = []
    let remaining = minutesPerDay

    // Warm-up (10-15% of session)
    const warmupMinutes = Math.max(5, Math.round(minutesPerDay * 0.15))
    const warmupId = WARMUP_GOALS[i % WARMUP_GOALS.length]
    const warmupGoal = getGoalById(warmupId)
    if (warmupGoal) {
      items.push({
        goalId: warmupGoal.id,
        title: warmupGoal.title,
        track: warmupGoal.track,
        icon: warmupGoal.icon,
        kind: 'warmup',
        minutes: warmupMinutes,
        path: goalPracticePath(warmupGoal),
      })
      remaining -= warmupMinutes
    }

    // Focus goal for the day (rotating through picked goals)
    if (focusGoals.length > 0 && remaining > 0) {
      const focus = focusGoals[i % focusGoals.length]
      const focusMinutes = Math.min(remaining, Math.max(10, Math.round(minutesPerDay * 0.35)))
      items.push({
        goalId: focus.id,
        title: focus.title,
        track: focus.track,
        icon: focus.icon,
        kind: 'focus',
        minutes: focusMinutes,
        path: goalPracticePath(focus),
      })
      remaining -= focusMinutes
    }

    // Secondary goal or review (every other day gets a review)
    if (remaining > 5) {
      if (i % 2 === 1 && reviewGoals.length > 0) {
        const review = reviewGoals[(i / 2 | 0) % reviewGoals.length]
        const reviewMinutes = Math.min(remaining, Math.max(8, Math.round(minutesPerDay * 0.25)))
        items.push({
          goalId: review.id,
          title: `Review: ${review.title}`,
          track: review.track,
          icon: '🔄',
          kind: 'review',
          minutes: reviewMinutes,
          path: goalPracticePath(review),
          note: 'Spaced repetition keeps old skills sharp.',
        })
        remaining -= reviewMinutes
      } else if (focusGoals.length > 1) {
        // Second focus goal — different track preferred
        const second = focusGoals[(i + 1) % focusGoals.length]
        const secondMinutes = Math.min(remaining, Math.max(8, Math.round(minutesPerDay * 0.25)))
        items.push({
          goalId: second.id,
          title: second.title,
          track: second.track,
          icon: second.icon,
          kind: 'focus',
          minutes: secondMinutes,
          path: goalPracticePath(second),
        })
        remaining -= secondMinutes
      }
    }

    // Listening on certain days
    if (remaining > 5 && listeningGoal && i % 3 === 0) {
      const listenMinutes = Math.min(remaining, Math.max(5, Math.round(minutesPerDay * 0.15)))
      items.push({
        goalId: listeningGoal.id,
        title: listeningGoal.title,
        track: listeningGoal.track,
        icon: listeningGoal.icon,
        kind: 'listening',
        minutes: listenMinutes,
        path: `/curriculum/goal/${listeningGoal.id}`,
        note: 'Active listening — not passive background music.',
      })
      remaining -= listenMinutes
    }

    // Fill remaining time with the first focus goal (deep work)
    if (remaining > 0 && focusGoals.length > 0) {
      const deepGoal = focusGoals[i % focusGoals.length]
      items.push({
        goalId: deepGoal.id,
        title: `Deep work: ${deepGoal.title}`,
        track: deepGoal.track,
        icon: '🎯',
        kind: 'focus',
        minutes: remaining,
        path: goalPracticePath(deepGoal),
      })
    }

    days.push({
      day: DAY_NAMES[i],
      label: DAY_LABELS[i],
      items,
      totalMinutes: items.reduce((s, it) => s + it.minutes, 0),
      isRestDay: false,
    })
  }

  return days
}

/** Summary stats for the plan header. */
export function planSummary(days: DayPlan[]): {
  practiceDays: number
  totalMinutes: number
  focusCount: number
  reviewCount: number
} {
  const practiceDays = days.filter((d) => !d.isRestDay).length
  const totalMinutes = days.reduce((s, d) => s + d.totalMinutes, 0)
  const focusCount = days.reduce((s, d) => s + d.items.filter((i) => i.kind === 'focus').length, 0)
  const reviewCount = days.reduce((s, d) => s + d.items.filter((i) => i.kind === 'review').length, 0)
  return { practiceDays, totalMinutes, focusCount, reviewCount }
}
