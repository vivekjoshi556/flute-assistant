// ─── Baseline & progress assessment system ───────────────────────────────────
// Machine-measurable metrics only: pitch accuracy, deviation (cents), stability,
// timing. Tone quality, expression and raga "feel" are NEVER claimed here —
// those go through recording self-review or teacher review.

import type { IndianNote } from '../types'
import type { SwarVariant } from '../music/noteVariants'

export type AssessmentTaskKind =
  | 'swaras'        // play a note sequence up/down
  | 'sustained'     // hold one note
  | 'alankar'       // play an alankar figure
  | 'register'      // octave/register jumps
  | 'phrase'        // free melodic phrase (baseline capture)
  | 'pulse'         // steady beat/tala awareness

export interface ExpectedNote {
  note: IndianNote
  variant?: SwarVariant
  /** MIDI-style octave offset from base (e.g. +1 for taar Sa). -1 lower. */
  octaveOffset?: number
}

export interface AssessmentTask {
  id: string
  kind: AssessmentTaskKind
  title: string
  instruction: string
  /** What the learner should play. */
  prompt: string
  /** Expected note sequence (for swaras/alankar/register tasks). */
  expected?: ExpectedNote[]
  /** Target note for sustained tasks. */
  targetNote?: ExpectedNote
  /** Which curriculum audit goal this feeds. */
  auditGoalId: string
  estimatedSeconds: number
  /** Notes shown to the learner as sargam text. */
  sargamText?: string
  /** Structured self-review checklist for capture-only tasks (and optional
   *  supplement for scored ones). These feed self-assessment, NOT machine score. */
  selfReview?: string[]
}

// ─── Pitch track produced by offline analysis ────────────────────────────────

export interface PitchFrame {
  /** seconds from recording start */
  t: number
  frequency: number
  /** mapped note + cents deviation, null if unvoiced/unmapped */
  note: IndianNote | null
  cents: number | null
  confidence: number
  volume: number
}

// ─── Metrics ─────────────────────────────────────────────────────────────────

export interface NoteSegment {
  expected: ExpectedNote
  detected: IndianNote | null
  /** median cents deviation from expected frequency, null if never detected */
  medianCents: number | null
  /** pitch stability: stddev of cents while the note sounded */
  stabilityCents: number | null
  /** fraction of the segment where a confident pitch was detected */
  coverage: number
  correct: boolean
}

export interface AssessmentMetrics {
  /** 0-100 headline score for this attempt. */
  score: number
  /** % of expected notes correctly identified. */
  noteAccuracy: number
  /** median absolute cents deviation across detected notes. */
  medianAbsCents: number | null
  /** mean stability (cents stddev) — lower is better. */
  meanStabilityCents: number | null
  /** % of expected notes missed entirely. */
  missedNoteRate: number
  /** For sustained: drift in cents from start to end of hold. */
  driftCents?: number | null
  /** For sustained: total voiced duration in seconds. */
  voicedSeconds?: number
  /** For pulse: inter-onset consistency if measurable. */
  timingConsistency?: number | null
  /** Free-text caveats — what this metric does NOT measure. */
  limitations: string[]
  segments?: NoteSegment[]
  /** detected note sequence (for phrase capture) */
  detectedSequence?: { note: IndianNote; t: number }[]
}

// ─── Stored records ──────────────────────────────────────────────────────────

export interface AssessmentRecording {
  id: string
  taskId: string
  /** ISO timestamp */
  date: string
  durationSeconds: number
  mimeType: string
  /** audio blob stored in IndexedDB (key = id) */
  metrics: AssessmentMetrics
  /** Structured self-review answers captured after listening back. */
  selfReview?: { date: string; affirmed: boolean[] }
  /** 'baseline' for the first attempt of a task, else 'progress' */
  kind: 'baseline' | 'progress'
}

export interface AssessmentAttempt {
  recording: AssessmentRecording
  /** playback URL is generated on demand via blob, not stored */
}
