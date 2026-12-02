import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useApp } from '../context/AppContext'
import { PHASES, TRACKS } from '../curriculum/types'
import type { CurriculumGoal, GoalStatus, TrackId } from '../curriculum/types'
import { getGoalById } from '../curriculum/index'
import { generateWeeklyPlan } from '../curriculum/planner'

const STATUS_META: Record<GoalStatus, { label: string; cls: string }> = {
  locked: { label: 'Locked', cls: 'bg-surface-overlay text-text-muted border-border' },
  available: { label: 'Available', cls: 'bg-surface-overlay text-text border-border' },
  'in-progress': { label: 'In progress', cls: 'bg-accent/10 text-accent border-accent/20' },
  'assessment-ready': { label: 'Ready to assess', cls: 'bg-warning/15 text-warning border-warning/30' },
  mastered: { label: 'Mastered', cls: 'bg-accent/15 text-accent border-accent/30' },
  'needs-revision': { label: 'Needs revision', cls: 'bg-danger/15 text-danger border-danger/30' },
  archived: { label: 'Archived', cls: 'bg-surface-overlay text-text-muted border-border' },
}

type Filter = 'up-next' | 'in-progress' | 'mastered' | 'locked' | 'revision' | 'all'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'up-next', label: 'Up next' },
  { id: 'in-progress', label: 'In progress' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'locked', label: 'Locked' },
  { id: 'revision', label: 'Revision' },
  { id: 'all', label: 'All' },
]

function matchesFilter(status: GoalStatus, filter: Filter): boolean {
  switch (filter) {
    case 'up-next': return status === 'available'
    case 'in-progress': return status === 'in-progress' || status === 'assessment-ready'
    case 'mastered': return status === 'mastered'
    case 'locked': return status === 'locked'
    case 'revision': return status === 'needs-revision'
    case 'all': return status !== 'archived'
  }
}

function GoalRow({ goal }: { goal: CurriculumGoal }) {
  const { curriculum } = useApp()
  const info = curriculum.statusFor(goal)
  const meta = STATUS_META[info.status]
  const progress = info.progress
  const lockedReason =
    info.status === 'locked'
      ? goal.prerequisites.map((id) => getGoalById(id)?.title ?? id).slice(0, 2).join(', ')
      : null

  return (
    <Link
      to={`/curriculum/goal/${goal.id}`}
      className="group flex items-center gap-4 rounded-2xl border border-border bg-surface-raised/70 px-5 py-4 transition-all duration-200 hover:border-accent/35 hover:bg-surface-overlay"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-surface/60 text-xl">
        {goal.icon}
      </span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p className="text-sm font-semibold text-text truncate">{goal.title}</p>
          {goal.ongoing && (
            <span className="text-[9px] font-semibold uppercase tracking-wider text-text-muted border border-border rounded px-1.5 py-0.5">
              ongoing
            </span>
          )}
        </div>
        <p className="text-xs text-text-muted mt-0.5 line-clamp-1">{goal.objective}</p>
        {info.status === 'locked' && lockedReason && (
          <p className="text-[10px] text-text-muted mt-0.5 truncate">
            Requires: {lockedReason}
          </p>
        )}
        {(info.status === 'in-progress' || info.status === 'assessment-ready') && progress.percent > 0 && (
          <div className="mt-1.5 h-1 bg-surface-overlay rounded-full overflow-hidden w-40">
            <div
              className="h-full bg-accent rounded-full transition-all"
              style={{ width: `${progress.percent}%` }}
            />
          </div>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 shrink-0">
        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${meta.cls}`}>
          {meta.label}
        </span>
        {goal.estimatedDays > 0 && (
          <span className="text-[10px] text-text-muted">~{goal.estimatedDays}d est.</span>
        )}
      </div>
    </Link>
  )
}

export function CurriculumScreen() {
  const { curriculum } = useApp()
  const [filter, setFilter] = useState<Filter>('up-next')
  const [trackFilter, setTrackFilter] = useState<TrackId | 'all'>('all')

  const overall = curriculum.overall
  const currentPhase = PHASES.find((p) => p.id === curriculum.currentPhaseId)
  const plan = useMemo(() => generateWeeklyPlan(curriculum.state), [curriculum.state])
  const practiceDays = plan.filter((d) => !d.isRestDay).length

  const filtered = useMemo(() => {
    return curriculum.allGoals.filter((g) => {
      if (trackFilter !== 'all' && g.track !== trackFilter) return false
      const status = curriculum.statusFor(g).status
      return matchesFilter(status, filter)
    })
  }, [curriculum, filter, trackFilter])

  // Group filtered goals by phase for display
  const byPhase = useMemo(() => {
    const groups = new Map<string, CurriculumGoal[]>()
    for (const g of filtered) {
      const arr = groups.get(g.phase) ?? []
      arr.push(g)
      groups.set(g.phase, arr)
    }
    return PHASES.map((p) => ({ phase: p, goals: groups.get(p.id) ?? [] })).filter((x) => x.goals.length > 0)
  }, [filtered])

  return (
    <Layout>
      <div className="max-w-3xl mx-auto py-6">
        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <p className="label-caps mb-2">Multi-year path</p>
          <h1 className="font-display text-4xl font-semibold text-text">Learning Path</h1>
          <p className="text-sm text-text-muted mt-2 max-w-2xl">
            A multi-year curriculum across {TRACKS.length} tracks. Progress is based on
            demonstrated mastery — never on time served. Estimates are guides, not deadlines.
          </p>
        </div>

        {/* Overall progress */}
        <div className="surface-card p-6 mb-6 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="font-display text-2xl font-semibold text-text">
                {currentPhase?.icon} {currentPhase?.name}
              </p>
              <p className="text-xs text-text-muted mt-0.5">{currentPhase?.tagline}</p>
            </div>
            <div className="text-right">
              <p className="font-display text-3xl font-semibold text-accent leading-none">{overall.percent}%</p>
              <p className="label-caps mt-1.5 text-[9px]!">overall</p>
            </div>
          </div>
          <div className="h-1.5 bg-surface-overlay rounded-full overflow-hidden ring-1 ring-inset ring-border/50">
            <div
              className="h-full bg-gradient-to-r from-accent-dim to-accent rounded-full transition-all duration-500"
              style={{ width: `${overall.percent}%` }}
            />
          </div>
          <p className="text-xs text-text-muted mt-2">
            {overall.done} of {overall.total} goals mastered ·{' '}
            {curriculum.mastered.length} total · {curriculum.needsRevision.length} need revision
          </p>
        </div>

        {/* Baseline assessment card */}
        <Link
          to="/assessment"
          className="group flex items-center gap-5 rounded-2xl border border-accent/25 bg-gradient-to-r from-accent/[0.07] to-transparent p-6 mb-4 transition-all duration-200 hover:border-accent/45"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-2xl">🎙️</span>
          <div className="flex-1 min-w-0">
            <p className="font-display font-semibold text-text group-hover:text-accent transition-colors">Baseline Assessment</p>
            <p className="text-xs text-text-muted mt-0.5">
              7 recorded tasks — pitch metrics measured automatically, recordings kept for review
            </p>
          </div>
          <span className="text-accent text-sm font-medium">Start →</span>
        </Link>

        {/* Phase-0 audit prompt */}
        {!curriculum.state.assessmentComplete && (
          <div className="relative overflow-hidden rounded-2xl border border-accent/25 bg-accent/[0.06] p-6 mb-6">
            <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
            <div className="relative">
            <p className="font-display text-lg font-semibold text-text mb-1.5">🧭 Start with the Foundation Audit</p>
            <p className="text-xs text-text-muted mb-4 max-w-lg">
              Six months of practice means some skills are solid and some aren't. The Phase 0
              audits find your real starting point — so you never re-drill what you already own.
            </p>
            <button
              onClick={() => curriculum.completeAssessment()}
              className="text-xs font-medium text-accent hover:text-accent-soft underline underline-offset-4 transition-colors"
            >
              I've reviewed the audit goals — hide this
            </button>
            </div>
          </div>
        )}

        {/* Weekly plan card */}
        <Link
          to="/curriculum/plan"
          className="group flex items-center gap-5 rounded-2xl border border-accent/25 bg-gradient-to-r from-accent/[0.07] to-transparent p-6 mb-10 transition-all duration-200 hover:border-accent/45"
        >
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent/10 text-2xl">📅</span>
          <div className="flex-1 min-w-0">
            <p className="font-display text-lg font-semibold text-text group-hover:text-accent transition-colors">Weekly Practice Plan</p>
            <p className="text-xs text-text-muted mt-0.5">
              {practiceDays} practice days · generated from your current position · {curriculum.state.minutesPerDay} min/day
            </p>
          </div>
          <span className="text-accent text-sm font-medium transition-transform duration-200 group-hover:translate-x-1">View →</span>
        </Link>

        {/* Track progress */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <h2 className="label-caps">Learning Tracks</h2>
            <span className="h-px flex-1 bg-gradient-to-r from-border-strong/60 to-transparent" />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            {TRACKS.map((track) => {
              const prog = curriculum.trackProgressFor(track.id)
              const pct = prog.total > 0 ? Math.round((prog.done / prog.total) * 100) : 0
              return (
                <Link
                  key={track.id}
                  to={`/curriculum?track=${track.id}`}
                  onClick={() => setTrackFilter(track.id)}
                  className="rounded-2xl border border-border bg-surface-raised/70 p-5 transition-all duration-200 hover:border-accent/35 hover:bg-surface-overlay"
                >
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-sm font-semibold text-text flex items-center gap-2">
                      <span>{track.icon}</span> {track.shortName}
                    </span>
                    <span className="text-xs text-text-muted tabular-nums">{prog.done}/{prog.total}</span>
                  </div>
                  <div className="h-1.5 bg-surface-overlay rounded-full overflow-hidden ring-1 ring-inset ring-border/50">
                    <div
                      className="h-full bg-gradient-to-r from-accent-dim to-accent rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Goal filters */}
        <section>
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted">
              Goals
            </h2>
            <div className="flex gap-1 flex-wrap">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-colors ${
                    filter === f.id
                      ? 'bg-accent/15 text-accent border-accent/30'
                      : 'bg-surface-raised text-text-muted border-border hover:border-accent/30'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {trackFilter !== 'all' && (
            <button
              onClick={() => setTrackFilter('all')}
              className="text-xs text-accent hover:underline mb-3"
            >
              Clear track filter: {TRACKS.find((t) => t.id === trackFilter)?.name} ×
            </button>
          )}

          {byPhase.length === 0 ? (
            <p className="text-sm text-text-muted text-center py-8">
              No goals match this filter.
            </p>
          ) : (
            <div className="space-y-6">
              {byPhase.map(({ phase, goals }) => {
                const prog = curriculum.phaseProgressFor(phase.id)
                return (
                  <div key={phase.id}>
                    <div className="flex items-baseline justify-between mb-2">
                      <h3 className="font-display text-xl font-semibold text-text flex items-center gap-2">
                        <span>{phase.icon}</span> {phase.name}
                      </h3>
                      <span className="text-[10px] text-text-muted tabular-nums">
                        {prog.total > 0 ? `${prog.done}/${prog.total}` : '—'} · {phase.indicativeTimeline}
                      </span>
                    </div>
                    <p className="text-[11px] text-text-muted mb-2 -mt-0.5">{phase.tagline}</p>
                    <div className="space-y-2">
                      {goals.map((g) => (
                        <GoalRow key={g.id} goal={g} />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        <p className="text-center text-xs text-text-muted mt-10">
          Estimates (~days) are typical learning time — not deadlines. Taking longer is normal.
          Mastery is demonstrated through practice, not elapsed time.
        </p>
      </div>
    </Layout>
  )
}
