import { useNavigate } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useApp } from '../context/AppContext'
import {
  COURSE_STAGES,
  COURSE_STEPS,
  dailyWarmupFor,
  targetNavState,
  targetPath,
  type CourseStep,
  type StepStatusInfo,
} from '../music/course'
import { getExerciseById } from '../music/lessonExercises'
import { getAlankarById } from '../music/alankars'
import { getSargamById } from '../music/sargams'

function stepLabel(step: CourseStep): string {
  const id = step.target.id
  switch (step.target.kind) {
    case 'exercise':
      return getExerciseById(id ?? '')?.title ?? id ?? ''
    case 'alankar':
      return getAlankarById(id ?? '')?.name ?? id ?? ''
    case 'sargam':
      return getSargamById(id ?? '')?.name ?? id ?? ''
    case 'guided':
      return `Guided: ${id}`
    case 'scale':
      return `Scale ${id === 'descending' ? 'Descending' : 'Ascending'}`
    case 'difficult-notes':
      return 'Weak Spots'
    case 'free':
      return 'Free Play'
  }
}

function statusChip(step: CourseStep, info: StepStatusInfo) {
  if (step.ongoing) {
    return info.streak > 0
      ? { text: `${info.streak}d streak`, cls: 'bg-surface-overlay text-text border-border' }
      : { text: 'Daily', cls: 'bg-surface-overlay text-text-muted border-border' }
  }
  switch (info.status) {
    case 'completed':
      return { text: '✓ Completed', cls: 'bg-accent/15 text-accent border-accent/30' }
    case 'ready':
      return { text: 'Ready — take checkpoint', cls: 'bg-warning/15 text-warning border-warning/30' }
    case 'in-progress':
      return {
        text: `Day ${Math.min(info.streak, step.requiredDays)}/${step.requiredDays}`,
        cls: 'bg-accent/10 text-accent border-accent/20',
      }
    case 'available':
      return { text: `${info.avgScore > 0 ? Math.round(info.avgScore) + '% avg' : 'Not started'}`, cls: 'bg-surface-overlay text-text-muted border-border' }
  }
}

export function CourseScreen() {
  const navigate = useNavigate()
  const { course } = useApp()

  const go = (step: CourseStep) => {
    navigate(targetPath(step.target), { state: targetNavState(step.target) })
  }

  const today = course.todayStep
  const warmup = course.warmupAlankar
  const dailyWarmup = dailyWarmupFor()

  return (
    <Layout>
      <div className="max-w-2xl mx-auto py-6">
        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <p className="label-caps mb-2">Guided course</p>
          <h1 className="font-display text-4xl font-semibold text-text">Your Practice Path</h1>
          <p className="text-sm text-text-muted mt-2 max-w-xl">
            A guided riyaz course — alankar warm-up every day, then staged steps that
            take several days each. Practice anything anytime; this is just today's
            suggestion.
          </p>
          <div className="mt-5 flex items-center gap-4">
            <div className="flex-1 h-1.5 bg-surface-overlay rounded-full overflow-hidden ring-1 ring-inset ring-border/50">
              <div
                className="h-full bg-gradient-to-r from-accent-dim to-accent rounded-full transition-all duration-500"
                style={{ width: `${(course.completedCount / course.totalSteps) * 100}%` }}
              />
            </div>
            <span className="text-xs text-text-muted whitespace-nowrap tabular-nums">
              {course.completedCount}/{course.totalSteps} steps
            </span>
          </div>
        </div>

        {/* Today's plan */}
        <div className="relative overflow-hidden surface-card border-accent/25 mb-10 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <div className="pointer-events-none absolute -top-20 -right-20 h-48 w-48 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative p-6">
          <p className="label-caps text-accent! mb-4">
            Today's Plan
          </p>
          <div className="space-y-3">
            {/* Warm-up — forever */}
            <div className="flex items-center gap-3 bg-surface/60 border border-border/60 rounded-xl px-4 py-3">
              <span className="text-xl">🔥</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-text">
                  Warm-up: {warmup.label}
                </p>
                <p className="text-xs text-text-muted">
                  Alankar first, always{course.warmupStreak > 0 ? ` — ${course.warmupStreak} day streak` : ''}
                </p>
              </div>
              <button
                onClick={() => navigate(`/practice/alankar/${warmup.id}`)}
                className="shrink-0 px-4 py-2 rounded-lg bg-accent/15 border border-accent/30 text-accent text-sm font-medium hover:bg-accent/25 transition-colors"
              >
                Start
              </button>
            </div>

            {/* Rotating daily warm-up — lifetime practice */}
            {dailyWarmup && (
              <div className="flex items-center gap-3 bg-surface/60 border border-border/60 rounded-xl px-4 py-3">
                <span className="text-xl">{dailyWarmup.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text truncate">
                    {dailyWarmup.title}
                  </p>
                  <p className="text-xs text-text-muted">Daily warm-up — forever</p>
                </div>
                <button
                  onClick={() => go(dailyWarmup)}
                  className="shrink-0 px-4 py-2 rounded-lg border border-border text-text-muted text-sm font-medium hover:border-accent/40 hover:text-accent transition-colors"
                >
                  Start
                </button>
              </div>
            )}

            {/* Main step */}
            {today ? (
              <div className="flex items-center gap-3 bg-surface/60 border border-border/60 rounded-xl px-4 py-3">
                <span className="text-xl">{today.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-text truncate">
                    {today.title}
                  </p>
                  <p className="text-xs text-text-muted line-clamp-1">{today.guidance}</p>
                </div>
                <button
                  onClick={() => go(today)}
                  className="shrink-0 px-4 py-2 rounded-lg bg-accent text-surface text-sm font-semibold hover:bg-accent-soft transition-colors"
                >
                  Practice
                </button>
              </div>
            ) : (
              <p className="text-sm text-accent text-center py-2">
                🎉 Course complete — keep the alankar warm-up and free play going!
              </p>
            )}
          </div>
          </div>
        </div>

        {/* Stages */}
        <div className="space-y-8">
          {COURSE_STAGES.map((stage) => {
            const steps = COURSE_STEPS.filter((s) => s.stage === stage.id)
            const prog = course.progressForStage(stage.id)
            if (steps.length === 0) return null
            return (
              <section key={stage.id}>
                <div className="flex items-baseline justify-between mb-3">
                  <h2 className="font-display text-2xl font-semibold text-text flex items-center gap-2.5">
                    <span>{stage.icon}</span> {stage.name}
                  </h2>
                  <span className="text-xs text-text-muted tabular-nums">
                    {prog.total > 0 ? `${prog.done}/${prog.total} done` : 'every day'}
                  </span>
                </div>
                <p className="text-xs text-text-muted mb-4 -mt-1">{stage.tagline}</p>
                <div className="space-y-2.5">
                  {steps.map((step) => {
                    const info = course.statusFor(step)
                    const chip = statusChip(step, info)
                    const isToday = today?.id === step.id
                    return (
                      <div
                        key={step.id}
                        className={`group rounded-2xl border px-5 py-4 transition-all duration-200 ${
                          isToday
                            ? 'border-accent/40 bg-accent/[0.05] shadow-[0_0_16px_rgba(212,175,55,0.08)]'
                            : 'border-border bg-surface-raised/70 hover:border-accent/30 hover:bg-surface-overlay'
                        }`}
                      >
                        <div className="flex items-center gap-4">
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-surface/60 text-lg">
                            {step.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-text">
                                {step.title}
                              </p>
                              {stepLabel(step) !== step.title && (
                                <span className="text-[11px] text-text-muted">
                                  · {stepLabel(step)}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-text-muted mt-0.5 line-clamp-2">
                              {step.guidance}
                            </p>
                          </div>
                          <div className="flex flex-col items-end gap-1.5 shrink-0">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${chip.cls}`}
                            >
                              {chip.text}
                            </span>
                            <button
                              onClick={() => go(step)}
                              className="text-xs text-accent hover:underline"
                            >
                              Practice →
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>
            )
          })}
        </div>

        <p className="text-center text-xs text-text-muted mt-10">
          Days must be consecutive — miss a day and the current step's count restarts,
          but everything you completed stays completed. Alankar and daily warm-ups
          never end — they are the foundation the course stands on.
        </p>
      </div>
    </Layout>
  )
}
