import { useCallback, useEffect, useState } from 'react'
import type { AppSettings, PracticeSession, UserStats } from '../types'

const SETTINGS_KEY = 'bansuri-settings'
const STATS_KEY = 'bansuri-stats'

/** How many raw sessions we keep for history/analytics. Scores live in
 *  `exerciseScores` and are never pruned, so this only bounds storage. */
const MAX_SESSIONS = 200

const DEFAULT_SETTINGS: AppSettings = {
  fluteKey: 'C',
  bansuriType: 'middle',
  baseOctave: 5,
  onboardingComplete: false,
  voiceNavigationEnabled: true,
}

const DEFAULT_STATS: UserStats = {
  practiceStreak: 0,
  totalPracticeTime: 0,
  lastSessionDuration: 0,
  lastPracticeDate: null,
  sessions: [],
  exerciseScores: {},
}

function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** Ensure saved settings have newer fields (baseOctave, bansuriType). */
function migrateSettings(settings: AppSettings): AppSettings {
  const migrated = { ...settings }
  if (!migrated.baseOctave) {
    migrated.baseOctave = DEFAULT_SETTINGS.baseOctave
  }
  if (!migrated.bansuriType) {
    migrated.bansuriType = DEFAULT_SETTINGS.bansuriType
  }
  if (migrated.voiceNavigationEnabled === undefined) {
    migrated.voiceNavigationEnabled = true
  }
  return migrated
}

function todayString(): string {
  return new Date().toISOString().slice(0, 10)
}

function yesterdayString(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

/** Stable key used in `stats.exerciseScores` for a session's target. */
export function exerciseScoreKey(session: PracticeSession): string | null {
  if (session.sargamId) return `sargam:${session.sargamId}`
  if (session.alankarId) return `alankar:${session.alankarId}`
  if (session.exerciseId) return `exercise:${session.exerciseId}`
  if (session.guidedType) {
    return `guided:${session.guidedType}:${session.baseOctave ?? ''}`
  }
  if (session.scaleDirection) {
    return `scale:${session.scaleDirection}:${session.baseOctave ?? ''}`
  }
  if (session.mode === 'difficult-notes') return 'difficult-notes'
  if (session.mode === 'free') return 'free'
  return null
}

/** The headline score for a session (0-100). */
export function sessionScore(session: PracticeSession): number {
  return (
    session.sargamScore ??
    session.alankarScore ??
    session.exerciseScore ??
    session.averageAccuracy
  )
}

function sessionDisplayName(session: PracticeSession): string | undefined {
  return (
    session.sargamName ??
    session.alankarName ??
    session.exerciseName ??
    session.mode
  )
}

export function useLocalStorage() {
  const [settings, setSettings] = useState<AppSettings>(() =>
    migrateSettings(loadJSON(SETTINGS_KEY, DEFAULT_SETTINGS)),
  )
  const [stats, setStats] = useState<UserStats>(() => {
    const loaded = loadJSON(STATS_KEY, DEFAULT_STATS)
    // Migrate older saves that predate the persistent score map.
    if (!loaded.exerciseScores) loaded.exerciseScores = {}
    return loaded
  })

  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings))
  }, [settings])

  useEffect(() => {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats))
  }, [stats])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }))
  }, [])

  const saveSession = useCallback((session: PracticeSession) => {
    setStats((prev) => {
      const duration = (session.endTime - session.startTime) / 1000
      const today = todayString()
      let streak = prev.practiceStreak

      if (prev.lastPracticeDate === today) {
        // same day, keep streak
      } else if (prev.lastPracticeDate === yesterdayString()) {
        streak += 1
      } else {
        streak = 1
      }

      const score = sessionScore(session)
      const scoreKey = exerciseScoreKey(session)

      // Persistent per-exercise score history — never pruned. Raw sessions
      // below are capped for storage, but best scores survive forever.
      let exerciseScores = prev.exerciseScores
      if (scoreKey && score > 0) {
        const prevEntry = exerciseScores[scoreKey]
        exerciseScores = {
          ...exerciseScores,
          [scoreKey]: {
            best: Math.max(prevEntry?.best ?? 0, score),
            last: score,
            attempts: (prevEntry?.attempts ?? 0) + 1,
            lastDate: today,
            name: prevEntry?.name ?? sessionDisplayName(session),
          },
        }
      }

      return {
        practiceStreak: streak,
        totalPracticeTime: prev.totalPracticeTime + duration,
        lastSessionDuration: duration,
        lastPracticeDate: today,
        sessions: [session, ...prev.sessions].slice(0, MAX_SESSIONS),
        exerciseScores,
      }
    })
  }, [])

  return { settings, stats, updateSettings, saveSession }
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)}s`
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  if (mins < 60) return secs > 0 ? `${mins}m ${secs}s` : `${mins}m`
  const hours = Math.floor(mins / 60)
  const remainMins = mins % 60
  return `${hours}h ${remainMins}m`
}
