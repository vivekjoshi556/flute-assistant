import { useMemo } from 'react'
import type { PitchReading } from '../types'
import type { IndianNote } from '../types'

export function TuningMeter({ cents, dimmed = false }: { cents: number; dimmed?: boolean }) {
  const clampedCents = Math.max(-50, Math.min(50, cents))
  const position = ((clampedCents + 50) / 100) * 100

  const color = useMemo(() => {
    if (dimmed) return 'bg-text-faint/30'
    const abs = Math.abs(cents)
    if (abs <= 10) return 'bg-accent'
    if (abs <= 25) return 'bg-warning'
    return 'bg-danger'
  }, [cents, dimmed])

  const glow = useMemo(() => {
    if (dimmed || Math.abs(cents) > 25) return 'none'
    const c = Math.abs(cents) <= 10 ? '212,175,55' : '208,138,62'
    return `0 0 10px rgba(${c},0.8)`
  }, [cents, dimmed])

  return (
    <div className={`w-full max-w-md mx-auto transition-opacity duration-300 ${dimmed ? 'opacity-40' : 'opacity-100'}`}>
      <div className="relative h-2 rounded-full bg-surface-overlay/90 ring-1 ring-inset ring-border/60">
        {/* In-tune sweet spot (±10 cents) */}
        <div
          className="absolute inset-y-0 rounded-full bg-accent/15"
          style={{ left: '40%', width: '20%' }}
        />
        {/* Center line */}
        <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-text/20" />
        {/* Needle */}
        <div
          className={`absolute top-1/2 h-3.5 w-1 -translate-y-1/2 rounded-full needle-transition ${color}`}
          style={{ left: `calc(${position}% - 2px)`, boxShadow: glow }}
        />
      </div>
      {/* Tick labels */}
      <div className="relative mt-1.5 h-3 max-w-md mx-auto text-[9px] font-medium uppercase tracking-wider text-text-faint">
        <span className="absolute left-0">−50</span>
        <span className="absolute left-1/2 -translate-x-1/2 text-accent/70">0</span>
        <span className="absolute right-0">+50</span>
      </div>
    </div>
  )
}

export function getTuningColorClass(cents: number): string {
  const abs = Math.abs(cents)
  if (abs <= 10) return 'text-accent'
  if (abs <= 25) return 'text-warning'
  return 'text-danger'
}

export function NoteDisplay({
  note,
  size = 'large',
}: {
  note: IndianNote | null
  size?: 'large' | 'medium'
}) {
  const sizeClass = size === 'large' ? 'text-7xl md:text-8xl' : 'text-5xl'
  return (
    <div className={`font-display font-semibold tracking-[0.18em] ${sizeClass} text-text`}>
      {note ?? '—'}
    </div>
  )
}

export function StabilityBar({ stability }: { stability: number }) {
  const color =
    stability >= 80 ? 'bg-accent' : stability >= 60 ? 'bg-warning' : 'bg-danger'

  return (
    <div className="w-full max-w-xs mx-auto">
      <div className="h-1.5 bg-surface-overlay rounded-full overflow-hidden ring-1 ring-inset ring-border/50">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${stability}%` }}
        />
      </div>
    </div>
  )
}

export function PitchGraph({ history }: { history: number[] }) {
  const width = 300
  const height = 60
  const points = history.slice(-100)

  const path = useMemo(() => {
    if (points.length < 2) return ''
    const step = width / (points.length - 1)
    return points
      .map((cents, i) => {
        const x = i * step
        const y = height / 2 - (cents / 50) * (height / 2 - 4)
        return `${i === 0 ? 'M' : 'L'}${x},${y}`
      })
      .join(' ')
  }, [points, width, height])

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full max-w-md h-16 mx-auto"
      preserveAspectRatio="none"
    >
      <line
        x1="0"
        y1={height / 2}
        x2={width}
        y2={height / 2}
        stroke="#d4af37"
        strokeOpacity="0.15"
        strokeWidth="1"
      />
      {path && (
        <path d={path} fill="none" stroke="#d4af37" strokeWidth="2" opacity="0.7" />
      )}
    </svg>
  )
}

export function BreathQualityIndicator({ reading }: { reading: PitchReading }) {
  const quality = useMemo(() => {
    const pitchScore = reading.stability
    const volumeScore = reading.volume > 0.01 && reading.volume < 0.5 ? 80 : 50
    const combined = pitchScore * 0.7 + volumeScore * 0.3
    if (combined >= 80) return { label: 'Excellent', color: 'text-accent' }
    if (combined >= 55) return { label: 'Good', color: 'text-warning' }
    return { label: 'Needs Work', color: 'text-danger' }
  }, [reading.stability, reading.volume])

  return (
    <div className="text-center">
      <p className="text-sm text-text-muted mb-1">Breath Control</p>
      <p className={`text-xl font-semibold ${quality.color}`}>{quality.label}</p>
    </div>
  )
}
