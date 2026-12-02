export const FLUTE_KEYS = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const

export type FluteKey = (typeof FLUTE_KEYS)[number]

export const INDIAN_NOTES = [
  'SA', 'RE', 'GA', 'MA', 'PA', 'DHA', 'NI',
] as const

export type IndianNote = (typeof INDIAN_NOTES)[number]

export type BreathQuality = 'Excellent' | 'Good' | 'Needs Work'

export interface PitchReading {
  frequency: number
  note: IndianNote | null
  octave: number
  cents: number
  confidence: number
  volume: number
  stability: number
  isPlaying: boolean
}

export interface NoteResult {
  note: IndianNote
  expectedNote: IndianNote
  detectedNote: IndianNote | null
  accuracy: number
  durationHeld: number
  /** MIDI octave of the expected note (e.g. 5 for middle octave, 6 for upper). */
  octave?: number
  /** Swar variant (komal, teevra, shuddha) for detailed tracking */
  variant?: 'shuddha' | 'komal' | 'teevra'
}

export interface PracticeSession {
  id: string
  mode: 'free' | 'guided' | 'scale' | 'sargam' | 'difficult-notes' | 'alankar' | 'exercise'
  startTime: number
  endTime: number
  averageAccuracy: number
  bestAccuracy: number
  noteResults: NoteResult[]
  sargamId?: string
  sargamName?: string
  sargamScore?: number
  alankarId?: string
  alankarName?: string
  alankarScore?: number
  exerciseId?: string
  exerciseName?: string
  exerciseScore?: number
  /** Optional celebratory message shown on the session summary. */
  completionMessage?: string
  /** Page to return to after the session summary (where practice started). */
  returnTo?: string
  guidedType?: GuidedExerciseType
  scaleDirection?: 'ascending' | 'descending'
  baseOctave?: number
}

/** Rolling best-score record for a single exercise — never pruned. */
export interface ExerciseScore {
  /** Best score ever achieved (0-100) */
  best: number
  /** Most recent score (0-100) */
  last: number
  /** Number of scored sessions */
  attempts: number
  /** ISO date (YYYY-MM-DD) of the most recent session */
  lastDate: string | null
  /** Display name captured from the first session that created this entry */
  name?: string
}

export interface UserStats {
  practiceStreak: number
  totalPracticeTime: number
  lastSessionDuration: number
  lastPracticeDate: string | null
  sessions: PracticeSession[]
  /** Best-score history per exercise, keyed `${kind}:${id}` — persists forever. */
  exerciseScores: Record<string, ExerciseScore>
}

export type GuidedExerciseType =
  | 'single'
  | 'ascending'
  | 'descending'
  | 'random'

export type BansuriType = 'middle' | 'bass' | 'small'

export const BANSURI_TYPES: { type: BansuriType; label: string; description: string; baseOctave: number }[] = [
  { type: 'middle', label: 'Middle Octave (19")', description: 'Most common beginner bansuri — 19–20 inches', baseOctave: 5 },
  { type: 'bass', label: 'Bass Octave (25"+)', description: 'Longer flute — deep, low register', baseOctave: 4 },
  { type: 'small', label: 'Small / High (13–15")', description: 'Short flute — bright, high register', baseOctave: 6 },
]

export interface AppSettings {
  fluteKey: FluteKey
  bansuriType: BansuriType
  baseOctave: number
  onboardingComplete: boolean
  voiceNavigationEnabled?: boolean
  /** How this bansuri produces komal/teevra swaras — affects technique guidance. */
  fingeringStyle?: 'half-hole' | 'keyed' | 'unknown'
}
