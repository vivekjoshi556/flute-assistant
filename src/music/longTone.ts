import type { PracticeSession } from '../types'
import { getExerciseById } from './lessonExercises'

// ─── Adaptive long-tone hold targets ─────────────────────────────────────────
// The hold timer for 'long-tone' exercises grows as the player earns it:
// hold the current target at QUALIFYING_ACCURACY or better on
// DAYS_REQUIRED consecutive practice days — rest days (Sundays) don't
// break the streak — and the target steps up. It never steps down, and
// it is capped.

/** Hold targets in seconds, in order. Last entry is the ceiling. */
export const LONG_TONE_LEVELS = [10, 13, 16, 20, 25, 30] as const

/** Consecutive qualifying days needed to unlock the next level. */
export const LONG_TONE_DAYS_REQUIRED = 3

/** Minimum session accuracy for a day to count toward progression. */
export const LONG_TONE_QUALIFYING_ACCURACY = 85

/** Long-tone holds use a tighter pitch margin than other exercises. */
export const LONG_TONE_TOLERANCE_CENTS = 20

/** Weekdays where skipping practice does not break the streak (0 = Sunday). */
const REST_DAYS = new Set([0])

const STORAGE_KEY = 'bansuri-long-tone'

export interface LongToneProgress {
  /** Current hold target in seconds. */
  targetSeconds: number
  /** Consecutive qualifying days at the current target. */
  daysAtLevel: number
  /** ISO date (YYYY-MM-DD) of the most recent qualifying session. */
  lastQualifyDate: string | null
}

function todayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

/**
 * Does the gap between the last qualifying day and today consist only of
 * rest days? A single Sunday between Saturday and Monday keeps the streak;
 * any other missed day breaks it.
 */
function streakContinues(lastQualifyDate: string | null, today: string): boolean {
  if (!lastQualifyDate) return false
  const cursor = new Date(`${lastQualifyDate}T00:00:00`)
  const end = new Date(`${today}T00:00:00`)
  while (cursor.getTime() < end.getTime()) {
    cursor.setDate(cursor.getDate() + 1)
    if (cursor.getTime() === end.getTime()) return true
    if (!REST_DAYS.has(cursor.getDay())) return false
  }
  return false
}

export function loadLongToneProgress(): LongToneProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { targetSeconds: LONG_TONE_LEVELS[0], daysAtLevel: 0, lastQualifyDate: null }
    const parsed = JSON.parse(raw) as Partial<LongToneProgress>
    const target = typeof parsed.targetSeconds === 'number' ? parsed.targetSeconds : LONG_TONE_LEVELS[0]
    return {
      targetSeconds: LONG_TONE_LEVELS.includes(target as never) ? target : nearestLevel(target),
      daysAtLevel: typeof parsed.daysAtLevel === 'number' ? parsed.daysAtLevel : 0,
      lastQualifyDate: parsed.lastQualifyDate ?? null,
    }
  } catch {
    return { targetSeconds: LONG_TONE_LEVELS[0], daysAtLevel: 0, lastQualifyDate: null }
  }
}

function nearestLevel(seconds: number): number {
  let best: number = LONG_TONE_LEVELS[0]
  for (const l of LONG_TONE_LEVELS) {
    if (Math.abs(l - seconds) < Math.abs(best - seconds)) best = l
  }
  return best
}

function saveLongToneProgress(p: LongToneProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p))
  } catch {
    // storage unavailable — progression is best-effort
  }
}

/** The hold target (seconds) currently in effect for long-tone exercises. */
export function currentLongToneTarget(): number {
  return loadLongToneProgress().targetSeconds
}

export function nextLongToneLevel(current: number): number | null {
  const idx = LONG_TONE_LEVELS.indexOf(current as never)
  if (idx === -1 || idx >= LONG_TONE_LEVELS.length - 1) return null
  return LONG_TONE_LEVELS[idx + 1]
}

export function isLongToneExercise(session: PracticeSession): boolean {
  if (session.mode !== 'exercise' || !session.exerciseId) return false
  return getExerciseById(session.exerciseId)?.evaluationMode === 'long-tone'
}

/**
 * Fold a finished long-tone session into the progression.
 * A session qualifies when EVERY note was held for at least the current
 * target at LONG_TONE_QUALIFYING_ACCURACY or better on average.
 * Qualification on LONG_TONE_DAYS_REQUIRED consecutive practice days
 * unlocks the next level — rest days don't break the streak, and the
 * target never decreases.
 */
export function recordLongToneSession(session: PracticeSession): LongToneProgress {
  const prev = loadLongToneProgress()
  if (!isLongToneExercise(session)) return prev

  const results = session.noteResults
  if (results.length === 0) return prev
  if (session.averageAccuracy < LONG_TONE_QUALIFYING_ACCURACY) return prev
  if (!results.every((r) => r.durationHeld >= prev.targetSeconds)) return prev

  const today = todayStr()
  if (prev.lastQualifyDate === today) return prev // already counted today

  const days = streakContinues(prev.lastQualifyDate, today)
    ? prev.daysAtLevel + 1
    : 1

  if (days >= LONG_TONE_DAYS_REQUIRED) {
    const next = nextLongToneLevel(prev.targetSeconds) ?? prev.targetSeconds
    const progressed: LongToneProgress = { targetSeconds: next, daysAtLevel: 0, lastQualifyDate: today }
    saveLongToneProgress(progressed)
    return progressed
  }

  const updated: LongToneProgress = { ...prev, daysAtLevel: days, lastQualifyDate: today }
  saveLongToneProgress(updated)
  return updated
}
