import { useState } from 'react'
import { useApp } from '../context/AppContext'
import { Layout } from '../components/Layout'
import { NotationLegend } from '../components/NotationLegend'
import { useTonePlayer } from '../hooks/useTonePlayer'
import { getNoteFrequency, formatFrequency } from '../music/notes'
import { INDIAN_NOTES, type IndianNote } from '../types'
import type { Register } from '../music/register'
import { formatNotationNote, swarName } from '../music/notation'

function getRegisterOptions(baseOctave: number): { value: Register; label: string; octave: number }[] {
  return [
    { value: 'lower', label: formatNotationNote({ note: 'SA', octaveOffset: -1 }), octave: baseOctave - 1 },
    { value: 'middle', label: formatNotationNote({ note: 'SA', octaveOffset: 0 }), octave: baseOctave },
    { value: 'higher', label: formatNotationNote({ note: 'SA', octaveOffset: 1 }), octave: baseOctave + 1 },
  ]
}

export function NoteReferenceScreen() {
  const { settings } = useApp()
  const registerOptions = getRegisterOptions(settings.baseOctave)
  const [selected, setSelected] = useState<IndianNote>('SA')
  const [baseOctave, setBaseOctave] = useState(settings.baseOctave)
  const [selectedOctave, setSelectedOctave] = useState(settings.baseOctave)
  const { play } = useTonePlayer(settings.fluteKey)

  const frequency = getNoteFrequency(selected, settings.fluteKey, selectedOctave)
  const displayLabel = formatNotationNote({
    note: selected,
    octaveOffset: selectedOctave - baseOctave,
  })

  const selectRegister = (octave: number) => {
    setBaseOctave(octave)
    setSelectedOctave(octave)
  }

  return (
    <Layout title="Note Reference" backTo="/">
      <p className="text-text-muted text-center mb-6">
        Select a note and play the reference tone to compare your sound.
      </p>

      <div className="flex justify-center gap-2 mb-6">
        {registerOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => selectRegister(opt.octave)}
            className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all duration-200 ${
              baseOctave === opt.octave
                ? 'bg-accent/15 text-accent border border-accent/40'
                : 'bg-surface-raised/60 border border-border-strong text-text-muted hover:text-text hover:border-accent/30'
            }`}
          >
            {opt.label}
            <span className="ml-1.5 text-[10px] font-normal opacity-70">{opt.value}</span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-2 mb-8 max-w-sm mx-auto">
        {INDIAN_NOTES.map((note) => (
          <button
            key={note}
            type="button"
            onClick={() => {
              setSelected(note)
              setSelectedOctave(baseOctave)
            }}
            className={`font-display py-3.5 rounded-2xl text-lg font-semibold transition-all duration-200 ${
              selected === note && selectedOctave === baseOctave
                ? 'bg-accent/15 text-accent border border-accent/40 shadow-[0_0_14px_rgba(212,175,55,0.15)]'
                : 'bg-surface-raised/60 border border-border-strong text-text-muted hover:text-text hover:border-accent/30'
            }`}
          >
            {swarName(note)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => {
            setSelected('SA')
            setSelectedOctave(baseOctave + 1)
          }}
          className={`font-display py-3.5 rounded-2xl text-lg font-semibold transition-all duration-200 ${
            selected === 'SA' && selectedOctave === baseOctave + 1
              ? 'bg-accent/15 text-accent border border-accent/40 shadow-[0_0_14px_rgba(212,175,55,0.15)]'
              : 'bg-surface-raised/60 border border-border-strong text-text-muted hover:text-text hover:border-accent/30'
          }`}
        >
          {'S\u0307a'}
        </button>
      </div>

      <div className="text-center space-y-8 surface-card p-10 sm:p-12">
        <div>
          <p className="label-caps mb-3">Note</p>
          <p className="font-display text-8xl font-semibold text-text tracking-wide">{displayLabel}</p>
          <p className="text-xs text-text-muted mt-2">
            {formatNotationNote({ note: 'SA', octaveOffset: selectedOctave - settings.baseOctave })} = Sa in this octave
          </p>
        </div>
        <div>
          <p className="label-caps mb-2">Frequency</p>
          <p className="font-mono text-2xl text-accent">{formatFrequency(frequency)}</p>
        </div>
        <button
          type="button"
          onClick={() => play(selected, 2, selectedOctave)}
          className="btn-primary px-10 py-4 text-lg"
        >
          <span>▶</span> Play Reference
        </button>
      </div>

      <div className="mt-6">
        <NotationLegend />
      </div>

      <p className="text-xs text-text-muted text-center mt-6">
        {'Ṡa'} (dot above) is the same Sa one octave higher — the top of the scale.
      </p>
    </Layout>
  )
}
