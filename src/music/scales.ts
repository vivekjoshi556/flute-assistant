import type { IndianNote } from '../types'
import type { NoteTarget } from './register'

export const MAJOR_SCALE_ASCENDING: IndianNote[] = [
  'SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI', 'SA',
]

export const MAJOR_SCALE_DESCENDING: IndianNote[] = [
  'SA', 'NI', 'DHA', 'PA', 'MA', 'GA', 'RE', 'SA',
]

export const SINGLE_NOTES: IndianNote[] = [
  'SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI', 'SA',
]

export function getScaleNotes(
  type: 'ascending' | 'descending' | 'single',
): IndianNote[] {
  switch (type) {
    case 'ascending':
      return [...MAJOR_SCALE_ASCENDING]
    case 'descending':
      return [...MAJOR_SCALE_DESCENDING]
    case 'single':
      return [...SINGLE_NOTES]
  }
}

// ─── Playable range ──────────────────────────────────────────────────────────
// A single bansuri cannot cover a full lower saptak (mandra Sa–Ni) — the low
// end bottoms out around mandra Pa, and the high end reaches roughly taar Pa.
// So every daily exercise spans lower Pa → higher Pa in ONE range:
//
//   Pạ Dhạ Nị | Sa Re Ga Ma Pa | Ṡa Ṙe Ġa Ṁa Ṗa
//   (dot below)   (madhya saptak)  (dot above)
//
// Lower saptak contributes Pa–Dha–Ni; upper saptak contributes Sa–Pa.

const LOWER_SAPTAK_TOP: IndianNote[] = ['PA', 'DHA', 'NI'] // at baseOctave - 1
const MIDDLE_SAPTAK: IndianNote[] = ['SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI']
const UPPER_SAPTAK_TOP: IndianNote[] = ['SA', 'RE', 'GA', 'MA', 'PA'] // at baseOctave + 1

function target(note: IndianNote, octave: number): NoteTarget {
  return { note, octave, variant: 'shuddha' }
}

/** Ascending playable range: lower Pa → higher Pa. */
export function getPlayableAscending(baseOctave: number): NoteTarget[] {
  const lower = baseOctave - 1
  const upper = baseOctave + 1
  return [
    ...LOWER_SAPTAK_TOP.map((n) => target(n, lower)),
    ...MIDDLE_SAPTAK.map((n) => target(n, baseOctave)),
    ...UPPER_SAPTAK_TOP.map((n) => target(n, upper)),
  ]
}

/** Descending playable range: higher Pa → lower Pa. */
export function getPlayableDescending(baseOctave: number): NoteTarget[] {
  return [...getPlayableAscending(baseOctave)].reverse()
}

/** Every playable (note, octave) pair — the pool for random exercises. */
export function getPlayablePool(baseOctave: number): NoteTarget[] {
  return getPlayableAscending(baseOctave)
}

export function getScaleTargets(
  type: 'ascending' | 'descending' | 'single',
  baseOctave = 4,
): NoteTarget[] {
  switch (type) {
    case 'ascending':
    case 'single':
      return getPlayableAscending(baseOctave)
    case 'descending':
      return getPlayableDescending(baseOctave)
  }
}

export function randomNoteTarget(baseOctave = 4): NoteTarget {
  const pool = getPlayablePool(baseOctave)
  return pool[Math.floor(Math.random() * pool.length)]
}

export function randomNoteTargets(count: number, baseOctave = 4): NoteTarget[] {
  const pool = getPlayablePool(baseOctave)
  return Array.from(
    { length: count },
    () => pool[Math.floor(Math.random() * pool.length)],
  )
}

export function randomNote(exclude?: IndianNote): IndianNote {
  const notes: IndianNote[] = ['SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI']
  const pool = exclude ? notes.filter((n) => n !== exclude) : notes
  return pool[Math.floor(Math.random() * pool.length)]
}

export const SCALE_INFO = {
  name: 'Playable Range',
  description:
    'Lower Pa to higher Pa — the full range a single bansuri can cover comfortably.',
  notes: MIDDLE_SAPTAK,
}
