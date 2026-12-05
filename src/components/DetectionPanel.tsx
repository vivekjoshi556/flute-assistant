import type { PitchReading } from '../types'
import type { IndianNote } from '../types'
import { formatCents, formatFrequency } from '../music/notes'
import { formatNotationNote } from '../music/notation'

/** Show an octave as the Sa swar of that octave (dot above/below = higher/lower). */
function octaveNotation(octave: number, baseOctave: number): string {
  return formatNotationNote({ note: 'SA', octaveOffset: octave - baseOctave })
}

interface DetectionPanelProps {
  reading: PitchReading
  expectedFrequency?: number | null
  targetNote?: IndianNote | null
  targetOctave?: number
  isPlaying?: boolean
  baseOctave?: number
}

export function DetectionPanel({
  reading,
  expectedFrequency = null,
  targetNote = null,
  targetOctave,
  isPlaying = false,
  baseOctave = 5,
}: DetectionPanelProps) {
  const rows = [
    {
      label: 'Status',
      value: isPlaying ? 'Playing' : 'Listening',
      highlight: isPlaying ? 'text-accent' : 'text-text-muted',
    },
    { label: 'Target Note', value: targetNote ?? '—' },
    {
      label: 'Expected Freq',
      value: expectedFrequency ? formatFrequency(expectedFrequency) : '—',
    },
    {
      label: 'Detected Note',
      value:
        reading.note && reading.octave > 0
          ? formatNotationNote({
              note: reading.note,
              octaveOffset: reading.octave - baseOctave,
            })
          : reading.note ?? '—',
    },
    { label: 'Your Frequency', value: formatFrequency(reading.frequency) },
    {
      label: 'Target Octave',
      value:
        targetOctave && targetOctave > 0
          ? octaveNotation(targetOctave, baseOctave)
          : '—',
    },
    {
      label: 'Your Octave',
      value:
        reading.octave > 0
          ? octaveNotation(reading.octave, baseOctave)
          : '—',
    },
    { label: 'Cents Offset', value: reading.note ? formatCents(reading.cents) : '—' },
    {
      label: 'Confidence',
      value: reading.confidence > 0 ? `${Math.round(reading.confidence * 100)}%` : '—',
    },
    {
      label: 'Stability',
      value: reading.stability > 0 ? `${reading.stability}%` : '—',
    },
    {
      label: 'Volume',
      value: reading.volume > 0 ? `${Math.round(reading.volume * 100)}%` : '—',
    },
  ]

  return (
    <div className="surface-card p-5">
      <h3 className="label-caps mb-4">
        Detection Panel
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {rows.map((row) => (
          <div key={row.label}>
            <p className="text-xs text-text-muted">{row.label}</p>
            <p
              className={`text-sm font-medium ${
                'highlight' in row && row.highlight
                  ? row.highlight
                  : row.label === 'Expected Freq' && expectedFrequency
                    ? 'text-text-muted'
                    : row.label === 'Your Frequency' && reading.frequency > 0
                      ? 'text-accent'
                      : 'text-text'
              }`}
            >
              {row.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
