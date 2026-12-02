import { Link, useNavigate } from 'react-router-dom'
import { useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { formatDuration } from '../hooks/useLocalStorage'
import { BANSURI_TYPES } from '../types'
import { useVoiceNavigation } from '../hooks/useVoiceNavigation'
import { LESSON_EXERCISES } from '../music/lessonExercises'
import { COURSE_STEPS, targetNavState, targetPath } from '../music/course'

interface NavItem {
  to: string
  title: string
  icon: string
  desc: string
  noteHint?: string
}

const PRACTICE_ITEMS: NavItem[] = [
  { to: '/practice/free', title: 'Free Practice', icon: '🎵', desc: 'Play freely, see your pitch live', noteHint: 'SA' },
  { to: '/practice/guided', title: 'Guided Practice', icon: '📖', desc: 'One note at a time with feedback', noteHint: 'RE' },
  { to: '/scale-trainer', title: 'Scale Trainer', icon: '🎼', desc: 'Shuddha scale ascending & descending', noteHint: 'GA' },
  { to: '/practice/sargam', title: 'Sargam Practice', icon: '🪈', desc: 'Named note sequences and patterns', noteHint: 'MA' },
  { to: '/practice/alankar', title: 'Alankar Practice', icon: '🎶', desc: 'Classical ornament exercises' },
  { to: '/practice/difficult-notes', title: 'Difficult Notes', icon: '🎯', desc: 'Target the notes you struggle with', noteHint: 'PA' },
]

const TOOL_ITEMS: NavItem[] = [
  { to: '/reference', title: 'Note Reference', icon: '🔊', desc: 'Listen to any swar', noteHint: 'DHA' },
  { to: '/progress', title: 'Progress', icon: '📊', desc: 'Sessions and accuracy over time', noteHint: 'NI' },
]

function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 5) return 'Late night riyaz'
  if (hour < 12) return 'Suprabhat'
  if (hour < 17) return 'Afternoon practice'
  if (hour < 21) return 'Evening riyaz'
  return 'Night practice'
}

export function HomeScreen() {
  const { settings, stats } = useApp()
  const bansuriLabel = BANSURI_TYPES.find((b) => b.type === settings.bansuriType)?.label ?? 'Middle Octave'
  const navigate = useNavigate()
  const greeting = useMemo(() => getGreeting(), [])

  const actionMappings = useMemo(() => ({
    SA: () => navigate('/practice/free'),
    RE: () => navigate('/practice/guided'),
    GA: () => navigate('/scale-trainer'),
    MA: () => navigate('/practice/sargam'),
    PA: () => navigate('/practice/difficult-notes'),
    DHA: () => navigate('/reference'),
    NI: () => navigate('/progress'),
  }), [navigate])

  const voiceNav = useVoiceNavigation({
    mappings: actionMappings,
    enabled: settings.voiceNavigationEnabled ?? false,
  })

  const isActive = (hint?: string) => hint && voiceNav.activeKey === hint

  return (
    <div className="min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-6xl flex-col px-4 py-8 sm:px-6 sm:py-10">

        {/* Hero Header */}
        <header className="animate-rise-in mb-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="label-caps mb-3 flex items-center gap-3">
                <span className="inline-block h-px w-8 bg-accent/60" />
                {greeting} · {new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
              </p>
              <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-wide text-text sm:text-6xl">
                Bansuri <span className="italic text-accent">Riyaz</span>
              </h1>
              <p className="mt-3 text-sm text-text-muted">
                {settings.fluteKey} · {bansuriLabel}
                {' · '}
                <Link to="/onboarding" className="text-accent/90 hover:text-accent hover:underline underline-offset-4 transition-colors">
                  Change flute
                </Link>
              </p>
            </div>

            {/* Stats */}
            <div className="flex gap-8 sm:gap-10">
              <StatBlock label="Streak" value={`${stats.practiceStreak}d`} />
              <StatBlock label="Total time" value={formatDuration(stats.totalPracticeTime)} />
              {stats.lastSessionDuration > 0 && (
                <StatBlock label="Last session" value={formatDuration(stats.lastSessionDuration)} />
              )}
            </div>
          </div>
        </header>

        {voiceNav.error && settings.voiceNavigationEnabled && (
          <p className="mb-6 text-xs text-danger">🎙️ {voiceNav.error}</p>
        )}

        {/* Main Content — practice sections left, today's plan on the side */}
        <div className="flex-1">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">

            <div className="order-2 lg:order-1 space-y-12">

              {/* Learn — full width */}
              <section className="animate-fade-up" style={{ animationDelay: '80ms' }}>
                <SectionLabel>Learn</SectionLabel>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <HubCard
                    to="/curriculum"
                    title="Learning Path"
                    subtitle="Multi-year curriculum & mastery tracking"
                    icon="🗺️"
                    highlight
                  />
                  <HubCard
                    to="/learn"
                    title="Theory Lessons"
                    subtitle="Swar, thaats, raag & more"
                    icon="📚"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <HubCard
                    to="/learn/exercises"
                    title="Lesson Exercises"
                    subtitle={`${LESSON_EXERCISES.length} playable exercises`}
                    icon="🪈"
                  />
                  <HubCard
                    to="/course"
                    title="Practice Course"
                    subtitle="Daily warm-ups & staged steps"
                    icon="☀️"
                  />
                </div>
              </section>

              {/* Practice */}
              <section className="animate-fade-up" style={{ animationDelay: '160ms' }}>
                <SectionLabel>Practice</SectionLabel>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {PRACTICE_ITEMS.map((item) => (
                    <PracticeCard
                      key={item.to}
                      item={item}
                      isActive={!!isActive(item.noteHint)}
                      progress={voiceNav.holdProgress}
                    />
                  ))}
                </div>
              </section>

              {/* Tools + Voice Nav hint */}
              <section className="animate-fade-up" style={{ animationDelay: '240ms' }}>
                <SectionLabel>Tools</SectionLabel>
                <div className="grid grid-cols-2 gap-4 mb-5">
                  {TOOL_ITEMS.map((item) => (
                    <PracticeCard
                      key={item.to}
                      item={item}
                      isActive={!!isActive(item.noteHint)}
                      progress={voiceNav.holdProgress}
                    />
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-text-faint">
                  🎙️ Enable voice navigation (mic button, top right on inner pages) to jump hands-free while playing.
                </p>
              </section>
            </div>

            {/* Today's plan — sidebar on desktop, on top on mobile */}
            <aside className="order-1 lg:order-2">
              <div className="lg:sticky lg:top-8 space-y-4">
                <TodayCard />
              </div>
            </aside>
          </div>
        </div>
      </div>
    </div>
  )
}

const DAILY_STEPS = COURSE_STEPS.filter((s) => s.stage === 'daily')

function TodayCard() {
  const { course } = useApp()
  const navigate = useNavigate()
  const warmup = course.warmupAlankar

  const goToStep = (step: (typeof DAILY_STEPS)[number]) => {
    navigate(targetPath(step.target), {
      state: { ...targetNavState(step.target), from: '/' },
    })
  }

  return (
    <section className="animate-rise-in relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-b from-accent/[0.08] to-surface-raised/40 p-6">
      {/* decorative corner glow */}
      <div className="pointer-events-none absolute -top-16 -right-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />

      <div className="relative">
        <div className="flex items-center justify-between mb-4">
          <h2 className="label-caps text-accent!">Today's Practice</h2>
          <Link to="/course" className="text-xs text-accent/80 hover:text-accent transition-colors">
            Course →
          </Link>
        </div>

        {/* Rotating warm-up alankar */}
        <div className="flex items-center gap-3 pb-4 mb-4 border-b border-accent/15">
          <span className="text-xl">🔥</span>
          <p className="flex-1 min-w-0 text-sm text-text truncate">
            <span className="text-text-muted">Warm-up:</span> {warmup.label}
            {course.warmupStreak > 0 && (
              <span className="text-text-muted"> · {course.warmupStreak}d streak</span>
            )}
          </p>
          <button
            onClick={() => navigate(`/practice/alankar/${warmup.id}`, { state: { from: '/' } })}
            className="shrink-0 rounded-lg border border-accent/30 bg-accent/10 px-3 py-1.5 text-xs font-semibold text-accent hover:bg-accent/20 transition-colors"
          >
            Alankar
          </button>
        </div>

        {/* Daily warm-up exercises */}
        <p className="label-caps text-[9px]! mb-3">Daily warm-ups</p>
        <div className="space-y-1">
          {DAILY_STEPS.map((step, i) => {
            const status = course.statusFor(step)
            return (
              <div
                key={step.id}
                className="group flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-accent/[0.06]"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <span className="text-base shrink-0">{step.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-text truncate leading-tight">{step.title}</p>
                  {status.streak > 0 && (
                    <p className="text-[10px] text-text-faint">{status.streak}d streak</p>
                  )}
                </div>
                <button
                  onClick={() => goToStep(step)}
                  className="shrink-0 rounded-md border border-accent/25 bg-accent/10 px-2.5 py-1 text-[11px] font-semibold text-accent opacity-80 transition-all hover:bg-accent/25 hover:opacity-100"
                >
                  Play
                </button>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <h2 className="label-caps">{children}</h2>
      <span className="h-px flex-1 bg-gradient-to-r from-border-strong/60 to-transparent" />
    </div>
  )
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <p className="font-display text-2xl font-semibold text-accent leading-none">{value}</p>
      <p className="label-caps mt-1.5 text-[9px]!">{label}</p>
    </div>
  )
}

function HubCard({
  to,
  title,
  subtitle,
  icon,
  highlight,
}: {
  to: string
  title: string
  subtitle: string
  icon: string
  highlight?: boolean
}) {
  return (
    <Link
      to={to}
      className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${
        highlight
          ? 'border-accent/30 bg-gradient-to-br from-accent/[0.09] to-surface-raised/60 hover:border-accent/50'
          : 'border-border bg-surface-raised/60 hover:border-accent/35 hover:bg-surface-overlay hover:-translate-y-0.5'
      }`}
    >
      <span
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent transition-opacity duration-300 ${
          highlight ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      />
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-surface/60 text-2xl transition-transform duration-300 group-hover:scale-105">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-display text-lg font-semibold text-text group-hover:text-accent transition-colors">{title}</p>
        <p className="mt-0.5 truncate text-xs text-text-muted">{subtitle}</p>
      </div>
      <span className="ml-auto text-text-faint transition-all duration-300 group-hover:translate-x-1 group-hover:text-accent">
        →
      </span>
    </Link>
  )
}

function PracticeCard({
  item,
  isActive,
  progress,
}: {
  item: NavItem
  isActive: boolean
  progress: number
}) {
  return (
    <Link
      to={item.to}
      className={`group relative flex flex-col rounded-2xl border p-5 transition-all duration-300 overflow-hidden ${
        isActive
          ? 'border-accent/50 bg-accent/[0.07] shadow-[0_0_20px_rgba(212,175,55,0.12)]'
          : 'border-border/80 bg-surface-raised/60 hover:border-accent/35 hover:bg-surface-overlay hover:-translate-y-1 hover:shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
      }`}
    >
      <span
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent transition-opacity duration-300 ${
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      />
      <div className="mb-3 flex items-start justify-between">
        <span className="text-2xl">{item.icon}</span>
        {item.noteHint && (
          <span className="rounded border border-accent/20 bg-accent/[0.08] px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider text-accent/80">
            {item.noteHint}
          </span>
        )}
      </div>
      <p className="text-sm font-semibold leading-snug text-text">{item.title}</p>
      <p className="mt-1.5 text-[11px] leading-relaxed text-text-muted line-clamp-2">{item.desc}</p>
      {isActive && progress > 0 && (
        <div
          className="absolute bottom-0 left-0 h-0.5 bg-accent transition-all"
          style={{ width: `${progress}%` }}
        />
      )}
    </Link>
  )
}
