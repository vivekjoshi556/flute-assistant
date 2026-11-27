import type { FluteKey } from '../types'
import { getNoteFrequency } from './notes'
import {
  formatNotationNote,
  parseNotationNote,
  type NotationNote,
  type OrnamentMark,
  type SwarVariant,
} from './notation'

export type { SwarVariant, OrnamentMark }
export { formatNotationNote, parseNotationNote }

export interface ParsedNote extends NotationNote {
  octaveOffset: number
  label: string
  /** Whether this is a rest (silence) */
  isRest: boolean
  /** Whether this is a grace note (ornament) */
  isGrace: boolean
}

/** Parse exercise notation into a playable note (see notation.ts for the grammar). */
export function parseExerciseNote(raw: string): ParsedNote {
  const parsed = parseNotationNote(raw)
  return {
    note: parsed.note,
    variant: parsed.variant ?? 'shuddha',
    octaveOffset: parsed.octaveOffset ?? 0,
    ornaments: parsed.ornaments ?? [],
    isGrace: parsed.isGrace ?? false,
    label: parsed.label,
    isRest: parsed.isRest,
  }
}

export function getVariantFrequency(
  parsed: ParsedNote,
  fluteKey: FluteKey,
  baseOctave: number,
): number {
  const octave = baseOctave + parsed.octaveOffset
  const base = getNoteFrequency(parsed.note, fluteKey, octave)
  if (parsed.variant === 'komal') {
    return base * Math.pow(2, -1 / 12)
  }
  if (parsed.variant === 'teevra') {
    return base * Math.pow(2, 1 / 12)
  }
  return base
}

export function centsBetween(frequency: number, target: number): number {
  if (frequency <= 0 || target <= 0) return Infinity
  return 1200 * Math.log2(frequency / target)
}

export function isPitchMatch(
  frequency: number,
  parsed: ParsedNote,
  fluteKey: FluteKey,
  baseOctave: number,
  toleranceCents = 35,
): boolean {
  const target = getVariantFrequency(parsed, fluteKey, baseOctave)
  return Math.abs(centsBetween(frequency, target)) <= toleranceCents
}

export function exerciseNotesToTargets(
  notes: string[],
  baseOctave: number,
): import('./register').NoteTarget[] {
  const result: import('./register').NoteTarget[] = []
  for (const raw of notes) {
    const parsed = parseExerciseNote(raw)
    // Skip rests in target sequence - they're for notation/reference only
    if (parsed.isRest) continue
    result.push({
      note: parsed.note,
      octave: baseOctave + parsed.octaveOffset,
      variant: parsed.variant,
      ornaments: parsed.ornaments,
      isGrace: parsed.isGrace || undefined,
    })
  }
  return result
}
