import { createContext, useCallback, useContext, type ReactNode } from 'react'
import type { AppSettings, PracticeSession, UserStats } from '../types'
import { useLocalStorage } from '../hooks/useLocalStorage'
import { useCourseProgress, type UseCourseReturn } from '../hooks/useCourse'
import { recordLongToneSession } from '../music/longTone'

interface AppContextValue {
  settings: AppSettings
  stats: UserStats
  updateSettings: (patch: Partial<AppSettings>) => void
  saveSession: (session: PracticeSession) => void
  activeSession: PracticeSession | null
  setActiveSession: (session: PracticeSession | null) => void
  /** Guided-course progress (daily warm-up + staged steps). */
  course: UseCourseReturn
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({
  children,
  activeSession,
  setActiveSession,
}: {
  children: ReactNode
  activeSession: PracticeSession | null
  setActiveSession: (session: PracticeSession | null) => void
}) {
  const { settings, stats, updateSettings, saveSession: saveStatsSession } = useLocalStorage()
  const course = useCourseProgress()
  const recordCourseSession = course.recordSession

  // Every finished session feeds both stats (scores/history) and the course.
  const saveSession = useCallback(
    (session: PracticeSession) => {
      saveStatsSession(session)
      recordCourseSession(session)
      recordLongToneSession(session)
    },
    [saveStatsSession, recordCourseSession],
  )

  return (
    <AppContext.Provider
      value={{
        settings,
        stats,
        updateSettings,
        saveSession,
        activeSession,
        setActiveSession,
        course,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
