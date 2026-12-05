import { useState, useRef, useEffect, type ReactNode } from 'react'
import type { PitchReading } from '../types'
import type { NoteTarget } from '../music/register'
import { noteTargetLabel, getTargetFrequency } from '../music/register'
import type { FluteKey } from '../types'
import { TuningMeter } from './TuningDisplay'
import { PitchTraceChart } from './PitchTraceChart'
import { MetronomeControls } from './MetronomeControls'
import { SequenceContext } from './SequenceContext'
import type { ChartPoint } from '../hooks/usePitchChart'
import { ORNAMENT_INFO } from '../music/notation'

export type FeedbackState =
  | { type: 'idle' }
  | { type: 'correct' }
  | { type: 'hold'; count: number }
  | { type: 'wrong'; expectedLabel: string; detectedLabel: string; distance: number }
  | { type: 'close'; cents: number; label: string }
  | { type: 'register'; message: string }

interface PracticeLayoutProps {
  target: NoteTarget | null
  targetSequence?: NoteTarget[]
  currentIndex?: number
  reading: PitchReading
  chartPoints: ChartPoint[]
  feedback: FeedbackState
  targetCents?: number
  fluteKey: FluteKey
  baseOctave?: number
  showMetronome?: boolean
  targetBpm?: number
  statusLabel?: string
  /** Seconds the current note must be held (breath/long-tone exercises). */
  holdTargetSeconds?: number
  /** Live elapsed hold time for the current note, in ms. */
  holdElapsedMs?: number
  children?: ReactNode
  footer?: ReactNode
}

// How long (ms) a feedback state must be stable before it's shown
const FEEDBACK_DEBOUNCE_MS = 380

export function PracticeLayout({
  target,
  targetSequence,
  currentIndex = 0,
  reading,
  chartPoints,
  feedback,
  targetCents = 0,
  fluteKey,
  baseOctave = 5,
  showMetronome = false,
  targetBpm,
  statusLabel = 'Play',
  holdTargetSeconds,
  holdElapsedMs = 0,
  children,
  footer,
}: PracticeLayoutProps) {
  const [showDetails, setShowDetails] = useState(false)
  const detectedNote = reading.note
  const targetLabel = target ? noteTargetLabel(target, baseOctave) : null
  const expectedFrequency = target ? getTargetFrequency(target, fluteKey) : null

  const isWayOff = Math.abs(targetCents) > 120
  const meterCents = isWayOff ? 0 : Math.max(-50, Math.min(50, targetCents))
  const isActive = reading.isPlaying && reading.frequency > 0

  // --- Debounced feedback to prevent UI jumping ---
  const [displayedFeedback, setDisplayedFeedback] = useState<FeedbackState>(feedback)
  const pendingFeedbackRef = useRef<FeedbackState>(feedback)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const incoming = feedback
    const current = displayedFeedback

    // If the feedback type is the same, update immediately (e.g. cents value update)
    if (incoming.type === current.type) {
      pendingFeedbackRef.current = incoming
      setDisplayedFeedback(incoming)
      return
    }

    // New different type — debounce it
    pendingFeedbackRef.current = incoming

    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)

    // Positive transitions (correct/hold) apply immediately — no need to wait
    if (incoming.type === 'correct' || incoming.type === 'hold') {
      setDisplayedFeedback(incoming)
      return
    }

    // For wrong/close/register/idle — debounce so we don't flash
    debounceTimerRef.current = setTimeout(() => {
      setDisplayedFeedback(pendingFeedbackRef.current)
    }, FEEDBACK_DEBOUNCE_MS)

    return () => {
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feedback])

  return (
    <div className="flex flex-col gap-5">
      {/* Target + inline tuning — no separate panel */}
      <div className="text-center">
        <p className="label-caps mb-2">
          {statusLabel}
          {targetSequence && targetSequence.length > 1 && (
            <span className="ml-2 normal-case tracking-normal text-text-faint">
              · {currentIndex + 1} / {targetSequence.length}
            </span>
          )}
        </p>
        <p className="font-display text-7xl font-semibold tracking-[0.12em] text-text sm:text-8xl">
          {targetLabel ?? '—'}
        </p>
        {target?.variant === 'komal' && (
          <p className="mt-1 text-xs text-text-muted">Komal — half-hole</p>
        )}
        {target?.variant === 'teevra' && (
          <p className="mt-1 text-xs text-text-muted">Teevra Ma</p>
        )}
        {target?.ornaments && target.ornaments.length > 0 && (
          <p className="mt-1 text-xs text-accent/80">
            {target.ornaments.map((o) => ORNAMENT_INFO[o].name).join(' + ')}
          </p>
        )}
        {/* Compact tuning meter — no box, no label noise */}
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <TuningMeter cents={meterCents} dimmed={!isActive} />
          <p className="text-[11px] text-text-muted">
            {!isActive
              ? `Blow steadily to play ${targetLabel ?? 'the note'}`
              : isWayOff
                ? `Find ${targetLabel} — you're on a different swar`
                : Math.abs(targetCents) <= 12
                  ? 'On pitch — hold steady'
                  : targetCents > 0
                    ? 'Slightly sharp — lower a touch'
                    : 'Slightly flat — raise a touch'}
          </p>
        </div>
        {holdTargetSeconds != null && holdTargetSeconds > 0 && (
          <HoldTimer elapsedMs={holdElapsedMs} targetSeconds={holdTargetSeconds} />
        )}
      </div>

      {targetSequence && targetSequence.length > 1 && (
        <SequenceContext
          sequence={targetSequence}
          currentIndex={currentIndex}
          baseOctave={baseOctave}
        />
      )}

      {showMetronome && (
        <div className="mx-auto w-full max-w-lg">
          <MetronomeControls targetBpm={targetBpm} />
        </div>
      )}

      <div className="space-y-3">
        <PitchTraceChart
          points={chartPoints}
          liveExpected={expectedFrequency}
          liveActual={reading.frequency > 0 ? reading.frequency : null}
          liveExpectedLabel={targetLabel}
          liveActualLabel={detectedNote}
        />

        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="group flex w-full items-center justify-center gap-2 rounded-lg border border-border/50 py-2.5 text-xs text-text-muted transition-all hover:border-accent/30 hover:text-text"
        >
            <span className={`inline-block transition-transform duration-200 ${showDetails ? 'rotate-180' : ''}`}>▾</span>
            {showDetails ? 'Hide details' : 'Show details'}
          </button>

          {showDetails && (
            <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border/50 bg-border/40 sm:grid-cols-4">
              <DetailCell label="Target" value={targetLabel ?? '—'} />
              <DetailCell
                label="Expected"
                value={expectedFrequency ? `${expectedFrequency.toFixed(1)} Hz` : '—'}
              />
              <DetailCell label="Detected" value={detectedNote ?? '—'} />
              <DetailCell
                label="Your pitch"
                value={reading.frequency > 0 ? `${reading.frequency.toFixed(1)} Hz` : '—'}
              />
            </div>
          )}
        </div>

      {children}
      {footer}
    </div>
  )
}

function HoldTimer({ elapsedMs, targetSeconds }: { elapsedMs: number; targetSeconds: number }) {
  const elapsed = elapsedMs / 1000
  const pct = Math.min(100, (elapsed / targetSeconds) * 100)
  const done = elapsed >= targetSeconds
  return (
    <div className="mx-auto mt-4 w-full max-w-md">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="label-caps">Hold</span>
        <span className={`font-mono text-sm tabular-nums ${done ? 'text-accent' : 'text-text'}`}>
          {done ? '✓ ' : ''}
          {elapsed.toFixed(1)}s / {targetSeconds}s
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-overlay ring-1 ring-inset ring-border/50">
        <div
          className={`h-full rounded-full transition-all duration-100 ${
            done
              ? 'bg-accent shadow-[0_0_8px_rgba(212,175,55,0.5)]'
              : elapsed > 0
                ? 'bg-accent/70'
                : 'bg-transparent'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function DetailCell({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface px-3 py-2.5">
      <p className="label-caps text-[9px]!">{label}</p>
      <p className="mt-0.5 font-medium text-text">{value}</p>
    </div>
  )
}
