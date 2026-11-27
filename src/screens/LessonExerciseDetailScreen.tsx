import { useEffect, useMemo, useRef } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PracticeLayout } from '../components/PracticeLayout'
import { useTargetPractice } from '../hooks/useTargetPractice'
import { useApp } from '../context/AppContext'
import { getExerciseById } from '../music/lessonExercises'
import { getLessonById } from '../music/lessons'
import { exerciseNotesToTargets } from '../music/noteVariants'

export function LessonExerciseDetailScreen() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const { settings, setActiveSession } = useApp()
  const navigate = useNavigate()

  const exercise = exerciseId ? getExerciseById(exerciseId) : undefined
  const lesson = exercise ? getLessonById(exercise.lessonId) : undefined

  const targets = useMemo(
    () => (exercise ? exerciseNotesToTargets(exercise.notes, settings.baseOctave) : []),
    [exercise, settings.baseOctave],
  )

  const pendingStart = useRef(false)

  const practice = useTargetPractice({
    fluteKey: settings.fluteKey,
    targets,
    enabled: !!exercise,
    minHoldDuration: exercise?.minHoldDuration,
    maxHoldDuration: exercise?.maxHoldDuration,
    toleranceCents: exercise?.toleranceCents,
    pollInterval: exercise?.pollInterval,
    confirmPolls: exercise?.confirmPolls,
    evaluationMode: exercise?.evaluationMode,
    stabilityThreshold: exercise?.stabilityThreshold,
    targetBpm: exercise?.targetBpm,
  })

  useEffect(() => {
    pendingStart.current = false
  }, [exerciseId])

  useEffect(() => {
    if (exercise && targets.length > 0 && !pendingStart.current) {
      pendingStart.current = true
      practice.start()
    }
  }, [exerciseId, exercise, targets.length]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [exerciseId])

  // On completion, hand off to the shared session-summary screen — same as
  // sargam/alankar/guided. The summary screen persists the session itself.
  const finishedRef = useRef(false)
  useEffect(() => {
    if (practice.phase === 'play') {
      finishedRef.current = false
      return
    }
    if (practice.phase === 'done' && !finishedRef.current && exercise) {
      finishedRef.current = true
      const session = practice.buildSession('exercise', {
        exerciseId: exercise.id,
        exerciseName: exercise.title,
        exerciseScore:
          practice.noteResults.length > 0
            ? practice.noteResults.reduce((a, r) => a + r.accuracy, 0) /
              practice.noteResults.length
            : 0,
        completionMessage: exercise.successMessage,
        baseOctave: settings.baseOctave,
      })
      setActiveSession(session)
      navigate('/session-summary')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practice.phase])

  if (!exercise || !lesson) {
    return (
      <Layout title="Not Found" backTo="/learn/exercises">
        <div className="p-8 text-center text-text-muted">Exercise not found.</div>
      </Layout>
    )
  }

  return (
    <Layout title={exercise.title} backTo="/learn/exercises" showMicHint>
      <div className="space-y-4 pb-8">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            to={`/learn/${lesson.id}`}
            className="rounded-full border border-border bg-surface-raised px-3 py-1 text-text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            ← {lesson.title}
          </Link>
          <span className="text-text-muted">{exercise.description}</span>
        </div>

        <PracticeLayout
          target={practice.target}
          targetSequence={targets}
          currentIndex={practice.currentIndex}
          reading={practice.reading}
          chartPoints={practice.chartPoints}
          feedback={practice.feedback}
          targetCents={practice.targetCents}
          fluteKey={settings.fluteKey}
          baseOctave={settings.baseOctave}
          showHints={practice.showHints}
          hintsAvailable
          showMetronome={exercise?.evaluationMode === 'rhythm'}
          targetBpm={exercise?.targetBpm}
          statusLabel="Play"
          footer={
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => navigate('/learn/exercises')}
                className="rounded-full border border-border px-6 py-2.5 text-sm text-text-muted transition-colors hover:text-text"
              >
                Stop Exercise
              </button>
            </div>
          }
        />

        {practice.error && (
          <p className="text-center text-sm text-danger">{practice.error}</p>
        )}
      </div>
    </Layout>
  )
}
