import { Link } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Layout } from '../components/Layout'
import { formatDuration } from '../hooks/useLocalStorage'
import { getExerciseById } from '../music/lessonExercises'
import type { IndianNote } from '../types'

export function ProgressScreen() {
  const { stats } = useApp()

  const accuracyByNote = computeAccuracyByNote(stats.sessions)
  const exerciseScores = computeExerciseScores(stats.exerciseScores)

  return (
    <Layout title="Progress" backTo="/">
      <div className="grid grid-cols-3 gap-4 mb-8 animate-fade-up">
        <div className="surface-card p-5 text-center">
          <p className="font-display text-3xl font-semibold text-accent leading-none">{stats.practiceStreak}</p>
          <p className="label-caps mt-2">Day streak</p>
        </div>
        <div className="surface-card p-5 text-center">
          <p className="font-display text-3xl font-semibold text-accent leading-none">
            {formatDuration(stats.totalPracticeTime)}
          </p>
          <p className="label-caps mt-2">Total time</p>
        </div>
        <div className="surface-card p-5 text-center">
          <p className="font-display text-3xl font-semibold text-accent leading-none">{stats.sessions.length}</p>
          <p className="label-caps mt-2">Sessions</p>
        </div>
      </div>

      {exerciseScores.length > 0 && (
        <div className="surface-card p-6 mb-8 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <h3 className="label-caps mb-5">Exercise Scores</h3>
          <div className="space-y-3">
            {exerciseScores.map((s) => (
              <div key={s.key} className="flex items-center gap-3">
                <span className="flex-1 text-sm font-medium truncate">{s.name}</span>
                <div className="w-24 h-2 bg-surface-overlay rounded-full overflow-hidden">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${s.bestScore}%` }}
                  />
                </div>
                <span className="text-sm text-text-muted w-14 text-right">
                  {Math.round(s.bestScore)}% best
                </span>
                <span className="text-xs text-text-muted w-8">
                  ×{s.attempts}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {Object.keys(accuracyByNote).length > 0 && (
        <div className="surface-card p-6 mb-8 animate-fade-up" style={{ animationDelay: '120ms' }}>
          <h3 className="label-caps mb-5">Accuracy By Note</h3>
          <div className="space-y-3">
            {Object.entries(accuracyByNote)
              // .sort(([a], [b]) => a.localeCompare(b))
              .sort(([, a], [, b]) => a - b)
              .map(([note, accuracy]) => (
                <div key={note} className="flex items-center gap-3">
                  <span className="w-10 font-bold text-sm">{note}</span>
                  <div className="flex-1 h-2 bg-surface-overlay rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${accuracy}%` }}
                    />
                  </div>
                  <span className="text-sm text-text-muted w-12 text-right">
                    {Math.round(accuracy)}%
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}

      <div className="mb-4 flex items-center gap-3">
        <h3 className="label-caps">Recent Sessions</h3>
        <span className="h-px flex-1 bg-gradient-to-r from-border-strong/60 to-transparent" />
      </div>
      {stats.sessions.length === 0 ? (
        <p className="text-text-muted text-center py-12 surface-card">
          No sessions yet. Start practicing!
        </p>
      ) : (
        <div className="space-y-2.5">
          {stats.sessions.slice(0, 10).map((session) => (
            <div
              key={session.id}
              className="surface-card-hover flex items-center justify-between px-5 py-4"
            >
              <div>
                <p className="font-medium capitalize">
                  {session.sargamName ?? session.alankarName ?? session.exerciseName ?? session.mode.replace('-', ' ')}
                </p>
                <p className="text-xs text-text-muted">
                  {new Date(session.startTime).toLocaleDateString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-accent font-medium">
                  {Math.round(session.averageAccuracy)}% avg
                </p>
                <p className="text-xs text-text-muted">
                  {formatDuration((session.endTime - session.startTime) / 1000)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center">
        <Link
          to="/practice/free"
          className="text-sm font-medium text-accent hover:text-accent-soft underline underline-offset-4 transition-colors"
        >
          Start practicing →
        </Link>
      </div>
    </Layout>
  )
}

function computeAccuracyByNote(
  sessions: { noteResults: { note: IndianNote; accuracy: number }[] }[],
): Record<string, number> {
  const map: Record<string, number[]> = {}
  for (const session of sessions) {
    for (const result of session.noteResults) {
      if (!map[result.note]) map[result.note] = []
      map[result.note].push(result.accuracy)
    }
  }
  const avg: Record<string, number> = {}
  for (const [note, values] of Object.entries(map)) {
    avg[note] = values.reduce((a, b) => a + b, 0) / values.length
  }
  return avg
}

function computeExerciseScores(
  exerciseScores: Record<
    string,
    { best: number; attempts: number; name?: string }
  >,
) {
  return Object.entries(exerciseScores)
    .map(([key, data]) => ({
      key,
      name: resolveScoreName(key, data.name),
      bestScore: data.best,
      attempts: data.attempts,
    }))
    .sort((a, b) => b.bestScore - a.bestScore)
}

/** Turn a score-map key + stored name into a human-friendly label. */
function resolveScoreName(key: string, stored?: string): string {
  const [kind, ...rest] = key.split(':')
  const id = rest.join(':')
  if (kind === 'exercise') {
    return getExerciseById(id)?.title ?? stored ?? id
  }
  if (stored && stored !== kind) return stored
  switch (kind) {
    case 'sargam':
      return id
    case 'alankar':
      return id
    case 'guided':
      return `Guided ${id.split(':')[0] ?? ''}`.trim()
    case 'scale':
      return `Scale ${id.split(':')[0] ?? ''}`.trim()
    case 'difficult-notes':
      return 'Difficult Notes'
    case 'free':
      return 'Free Practice'
    default:
      return stored ?? key
  }
}
