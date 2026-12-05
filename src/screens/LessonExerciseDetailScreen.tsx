import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { PracticeLayout } from '../components/PracticeLayout'
import { useTargetPractice } from '../hooks/useTargetPractice'
import { useApp } from '../context/AppContext'
import { getExerciseById } from '../music/lessonExercises'
import { getLessonById } from '../music/lessons'
import { exerciseNotesToTargets } from '../music/noteVariants'
import {
  loadLongToneProgress,
  nextLongToneLevel,
  LONG_TONE_DAYS_REQUIRED,
  LONG_TONE_QUALIFYING_ACCURACY,
  type LongToneProgress,
} from '../music/longTone'

export function LessonExerciseDetailScreen() {
  const { exerciseId } = useParams<{ exerciseId: string }>()
  const { settings, setActiveSession } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const [returnTo] = useState(() =>
    typeof location.state?.from === 'string' ? location.state.from : '/learn/exercises',
  )
  // Read fresh on every render — cheap localStorage read, always current
  // after a session is recorded on the summary screen.
  const longToneProgress = loadLongToneProgress()

  const exercise = exerciseId ? getExerciseById(exerciseId) : undefined
  const lesson = exercise ? getLessonById(exercise.lessonId) : undefined

  const targets = useMemo(
    () => (exercise ? exerciseNotesToTargets(exercise.notes, settings.baseOctave) : []),
    [exercise, settings.baseOctave],
  )

  const pendingStart = useRef(false)

  // Effective per-note hold target — same value passed to the practice hook.
  const effectiveHoldSeconds = exercise
    ? exercise.evaluationMode === 'long-tone'
      ? Math.max(longToneProgress.targetSeconds, exercise.minHoldDuration ?? 0)
      : exercise.minHoldDuration ?? 0
    : 0
  // Only breath-style holds get the on-screen timer — skip sub-second
  // ornament/glide minimums where a countdown would just be noise.
  const holdTargetSeconds = effectiveHoldSeconds >= 2 ? effectiveHoldSeconds : undefined

  const practice = useTargetPractice({
    fluteKey: settings.fluteKey,
    targets,
    enabled: !!exercise,
    minHoldDuration: exercise?.evaluationMode === 'long-tone'
        ? Math.max(longToneProgress.targetSeconds, exercise.minHoldDuration ?? 0)
        : exercise?.minHoldDuration,
    maxHoldDuration: exercise?.maxHoldDuration,
    toleranceCents: exercise?.toleranceCents,
    pollInterval: exercise?.pollInterval,
    confirmPolls: exercise?.confirmPolls,
    evaluationMode: exercise?.evaluationMode,
    stabilityThreshold: exercise?.stabilityThreshold,
    targetBpm: exercise?.targetBpm,
    baseOctave: settings.baseOctave,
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
        returnTo,
      })
      setActiveSession(session)
      navigate('/session-summary')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [practice.phase])

  if (!exercise || !lesson) {
    return (
      <Layout title="Not Found" backTo={returnTo}>
        <div className="p-8 text-center text-text-muted">Exercise not found.</div>
      </Layout>
    )
  }

  return (
    <Layout title={exercise.title} backTo={returnTo} showMicHint>
      <div className="space-y-4 pb-8">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Link
            to={`/learn/${lesson.id}`}
            className="rounded-full border border-border-strong bg-surface-raised/70 px-3.5 py-1.5 text-xs text-text-muted transition-colors hover:border-accent/40 hover:text-accent"
          >
            ← {lesson.title}
          </Link>
          <span className="text-text-muted">{exercise.description}</span>
        </div>

        {exercise.evaluationMode === 'long-tone' && (
          <LongToneProgressCard
            progress={longToneProgress}
            effectiveTarget={Math.max(
              longToneProgress.targetSeconds,
              exercise.minHoldDuration ?? 0,
            )}
          />
        )}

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
          showMetronome={exercise?.evaluationMode === 'rhythm'}
          targetBpm={exercise?.targetBpm}
          statusLabel="Play"
          holdTargetSeconds={holdTargetSeconds}
          holdElapsedMs={practice.holdElapsedMs}
          footer={
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => navigate(returnTo)}
                className="btn-secondary px-6! py-2.5! text-sm"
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

function LongToneProgressCard({
  progress,
  effectiveTarget,
}: {
  progress: LongToneProgress
  effectiveTarget: number
}) {
  const next = nextLongToneLevel(effectiveTarget)
  const pct = Math.min(100, (progress.daysAtLevel / LONG_TONE_DAYS_REQUIRED) * 100)
  return (
    <div className="rounded-2xl border border-accent/25 bg-gradient-to-r from-accent/[0.07] to-transparent px-5 py-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-text">
          🎯 Hold goal: <span className="text-accent">{effectiveTarget}s</span> per note
        </p>
        <p className="text-xs text-text-muted whitespace-nowrap">
          {progress.daysAtLevel}/{LONG_TONE_DAYS_REQUIRED} days
          {next ? ` · next ${next}s` : ' · max level'}
        </p>
      </div>
      <div className="mt-2.5 h-1.5 rounded-full bg-surface-overlay overflow-hidden ring-1 ring-inset ring-border/50">
        <div
          className="h-full rounded-full bg-gradient-to-r from-accent-dim to-accent transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="mt-1.5 text-[11px] text-text-muted">
        Hold every note for the full {effectiveTarget}s at{' '}
        {LONG_TONE_QUALIFYING_ACCURACY}%+ accuracy on {LONG_TONE_DAYS_REQUIRED}{' '}
        consecutive days to unlock the next level — Sundays off don't break
        the streak, and it never goes down.
      </p>
    </div>
  )
}
