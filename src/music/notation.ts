// ─── Bansuri sargam notation ─────────────────────────────────────────────────
// Canonical written form for notes and ornaments:
//
//   Sa Re Ga Ma Pa Dha Ni        shuddha swaras (plain = middle octave)
//   Ṡa / Ṣa  (dot above/below)   higher / lower octave
//   Re(k)                         komal swar
//   Ma(t)                         teevra swar
//   Sa~   meend   (glide / slide)
//   Sa-   khatka  (rapid turn)
//   Sa≈   murki   (delicate swirl)
//   Sa≋   gamak   (heavy oscillation)
//   Sa∿   andolan (slow sway)
//   Sa»   taan    (fast run)
//   (Sa)  kan swar (grace note)
//   ·     rest    (silence)
//
// Dots are combining marks: U+0307 (above) and U+0323 (below), placed after
// the first letter — e.g. 'S' + '\u0307' + 'a' renders as Ṡa.

import type { IndianNote } from '../types'

export type SwarVariant = 'shuddha' | 'komal' | 'teevra'

export type OrnamentMark = 'meend' | 'khatka' | 'murki' | 'gamak' | 'andolan' | 'taan'

export const SWAR_NAMES: Record<IndianNote, string> = {
  SA: 'Sa',
  RE: 'Re',
  GA: 'Ga',
  MA: 'Ma',
  PA: 'Pa',
  DHA: 'Dha',
  NI: 'Ni',
}

export function swarName(note: IndianNote): string {
  return SWAR_NAMES[note]
}

const DOT_ABOVE = '̇' // U+0307 combining dot above
const DOT_BELOW = '̣' // U+0323 combining dot below

/** Put a combining dot above the first letter of a swar name. */
export function dotAbove(name: string): string {
  return name.length > 0 ? name[0] + DOT_ABOVE + name.slice(1) : name
}

/** Put a combining dot below the first letter of a swar name. */
export function dotBelow(name: string): string {
  return name.length > 0 ? name[0] + DOT_BELOW + name.slice(1) : name
}

export const ORNAMENT_ORDER: OrnamentMark[] = ['meend', 'khatka', 'murki', 'gamak', 'andolan', 'taan']

export const ORNAMENT_INFO: Record<OrnamentMark, { suffix: string; name: string; description: string }> = {
  meend: { suffix: '~', name: 'Meend', description: 'Slide / glide into the note — one unbroken breath' },
  khatka: { suffix: '-', name: 'Khatka', description: 'Rapid turn or shake around the note' },
  murki: { suffix: '≈', name: 'Murki', description: 'Delicate, quick decorative swirl' },
  gamak: { suffix: '≋', name: 'Gamak', description: 'Heavy rhythmic oscillation' },
  andolan: { suffix: '∿', name: 'Andolan', description: 'Slow, gentle microtonal sway' },
  taan: { suffix: '»', name: 'Taan', description: 'Fast melodic run' },
}

const SUFFIX_TO_ORNAMENT = new Map<string, OrnamentMark>(
  ORNAMENT_ORDER.map((o) => [ORNAMENT_INFO[o].suffix, o]),
)

export interface NotationNote {
  note: IndianNote
  variant?: SwarVariant
  /** Octaves relative to the base (middle) octave: +1 = dot above, -1 = dot below. */
  octaveOffset?: number
  ornaments?: OrnamentMark[]
  isGrace?: boolean
}

/** Render a note in canonical sargam notation. */
export function formatNotationNote(n: NotationNote): string {
  let name = SWAR_NAMES[n.note]
  const offset = n.octaveOffset ?? 0
  if (offset > 0) name = dotAbove(name)
  else if (offset < 0) name = dotBelow(name)
  if (n.variant === 'komal') name += '(k)'
  else if (n.variant === 'teevra') name += '(t)'
  const seen = new Set<OrnamentMark>()
  for (const o of n.ornaments ?? []) {
    if (seen.has(o)) continue
    seen.add(o)
    name += ORNAMENT_INFO[o].suffix
  }
  if (n.isGrace) name = `(${name})`
  return name
}

const INDIAN_SET = new Set<string>(['SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI'])
const KOMAL_NOTES = new Set<string>(['RE', 'GA', 'DHA', 'NI'])
const REST_TOKENS = new Set(['-', '_', '—', '·'])

export interface ParsedNotationNote extends NotationNote {
  label: string
  isRest: boolean
  isGrace: boolean
}

/**
 * Parse one token of exercise notation into a note.
 * Accepts the canonical form (dots, (k), (t), ornament suffixes, parens for
 * kan swar, '·' for rest) plus the legacy forms (SA, re, Ma↑, SA↑, -, (SA)).
 */
export function parseNotationNote(raw: string): ParsedNotationNote {
  let s = raw.trim()

  if (REST_TOKENS.has(s)) {
    return {
      note: 'SA', variant: 'shuddha', octaveOffset: 0, ornaments: [],
      label: '·', isRest: true, isGrace: false,
    }
  }

  // Trailing ornament marks (canonical form: they come last).
  const ornaments: OrnamentMark[] = []
  while (s.length > 0) {
    const last = s[s.length - 1]
    const mark = SUFFIX_TO_ORNAMENT.get(last)
    if (!mark) break
    ornaments.unshift(mark)
    s = s.slice(0, -1)
  }

  // Grace / kan swar: wrapped in parentheses.
  let isGrace = false
  if (s.length > 2 && s.startsWith('(') && s.endsWith(')')) {
    isGrace = true
    s = s.slice(1, -1).trim()
  }

  // Explicit variant suffixes: Re(k), Ma(t)
  let variant: SwarVariant | undefined
  if (s.endsWith('(k)')) {
    variant = 'komal'
    s = s.slice(0, -3)
  } else if (s.endsWith('(t)')) {
    variant = 'teevra'
    s = s.slice(0, -3)
  }

  // Legacy teevra: 'Ma↑' (mixed-case Ma with up arrow)
  const wasLegacyTeevra = /^Ma↑$/.test(s)

  // Octave: combining dots (canonical) + legacy ↑/↓ arrows.
  let octaveOffset = 0
  let core = ''
  for (const ch of s.normalize('NFD')) {
    if (ch === DOT_ABOVE) octaveOffset += 1
    else if (ch === DOT_BELOW) octaveOffset -= 1
    else core += ch
  }
  if (core.endsWith('↑')) {
    octaveOffset += 1
    core = core.slice(0, -1)
  }
  if (core.endsWith('↓')) {
    octaveOffset -= 1
    core = core.slice(0, -1)
  }

  const upper = core.toUpperCase()
  const note = upper as IndianNote
  if (!INDIAN_SET.has(note)) {
    throw new Error(`Unknown note: ${raw}`)
  }

  // Legacy 'Ma↑' means teevra Ma, not an octave shift.
  if (!variant && wasLegacyTeevra) {
    variant = 'teevra'
    octaveOffset = 0
  } else if (!variant && core === core.toLowerCase() && KOMAL_NOTES.has(note)) {
    // Legacy implicit komal: all-lowercase re/ga/dha/ni without an explicit (k).
    // Canonical 'Re'/'Ga' (capitalized) stays shuddha.
    variant = 'komal'
  }

  const resolved: NotationNote = {
    note,
    variant: variant ?? 'shuddha',
    octaveOffset,
    ornaments,
    isGrace,
  }
  return {
    ...resolved,
    label: formatNotationNote(resolved),
    isRest: false,
    isGrace,
  }
}

// ─── Legend (shown in the UI) ────────────────────────────────────────────────
// The five basics the player already knows are intentionally left out:
// dot above = higher octave, dot below = lower octave, (k) = komal,
// (t) = teevra, ~ = meend.

export interface LegendEntry {
  mark: string
  meaning: string
}

export const KAN_SWAR_MARK = '(Sa)'
export const REST_MARK = '·'

export const ORNAMENT_LEGEND: LegendEntry[] = [
  { mark: `Sa${ORNAMENT_INFO.khatka.suffix}`, meaning: 'Khatka — rapid turn / shake' },
  { mark: `Sa${ORNAMENT_INFO.murki.suffix}`, meaning: 'Murki — delicate swirl' },
  { mark: `Sa${ORNAMENT_INFO.gamak.suffix}`, meaning: 'Gamak — heavy oscillation' },
  { mark: `Sa${ORNAMENT_INFO.andolan.suffix}`, meaning: 'Andolan — slow sway' },
  { mark: `Sa${ORNAMENT_INFO.taan.suffix}`, meaning: 'Taan — fast run' },
  { mark: KAN_SWAR_MARK, meaning: 'Kan swar — grace note flicker' },
  { mark: REST_MARK, meaning: 'Rest — silence' },
]
