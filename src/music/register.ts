import type { FluteKey, IndianNote } from '../types'
import { getNoteFrequency } from './notes'
import type { OrnamentMark, SwarVariant } from './noteVariants'
import { formatNotationNote } from './notation'

export type Register = 'lower' | 'middle' | 'higher'

export interface NoteTarget {
  note: IndianNote
  octave: number
  variant?: SwarVariant
  /** Ornament marks to display with the note (meend ~, khatka -, etc.). */
  ornaments?: OrnamentMark[]
  /** Grace / kan swar note — displayed in parentheses. */
  isGrace?: boolean
}

export function getTargetFrequency(target: NoteTarget, fluteKey: FluteKey): number {
  const base = getNoteFrequency(target.note, fluteKey, target.octave)
  if (target.variant === 'komal') return base * Math.pow(2, -1 / 12)
  if (target.variant === 'teevra') return base * Math.pow(2, 1 / 12)
  return base
}

/** Display a target in canonical sargam notation (dots, (k)/(t), ornament marks). */
export function noteTargetLabel(target: NoteTarget, baseOctave = 5): string {
  return formatNotationNote({
    note: target.note,
    variant: target.variant,
    octaveOffset: target.octave - baseOctave,
    ornaments: target.ornaments,
    isGrace: target.isGrace,
  })
}

/** How closely a played frequency matches a target note, octave, and variant. */
export function matchToTarget(
  frequency: number,
  _detectedNote: IndianNote | null,
  _detectedOctave: number,
  target: NoteTarget,
  fluteKey: FluteKey,
): { matches: boolean; centsOff: number } {
  if (frequency <= 0) {
    return { matches: false, centsOff: 999 }
  }

  const expected = getTargetFrequency(target, fluteKey)
  const cents = Math.abs(1200 * Math.log2(frequency / expected))

  if (target.variant && target.variant !== 'shuddha') {
    return { matches: cents <= 40, centsOff: cents }
  }

  // For shuddha notes, frequency is the ground truth: cents already encode
  // pitch AND octave (SA5 vs SA6 are ~1200 cents apart). The detected
  // note/octave labels come from a smoothed pipeline that can lag real
  // playing by a few hundred ms — vetoing on them rejects correct input
  // during fast transitions (e.g. SA↔SA↑ inside long palta/alankar runs).
  return { matches: cents <= 40, centsOff: cents }
}
