import type { CourseTarget } from '../music/course'

// ─── Learning tracks ─────────────────────────────────────────────────────────

export type TrackId =
  | 'fundamentals'   // A — technique & swara accuracy
  | 'alankars'       // B — alankars & technical patterns
  | 'breath'         // C — breath control & tone (continuous)
  | 'taal'           // D — rhythm & taal
  | 'theory'         // E — Hindustani theory
  | 'ragas'          // F — raga learning
  | 'ornaments'      // G — bansuri ornamentation & expression
  | 'repertoire'     // H — compositions & repertoire
  | 'listening'      // I — listening & ear training
  | 'improvisation'  // J — improvisation & independence

export interface Track {
  id: TrackId
  name: string
  shortName: string
  description: string
  icon: string
  /** Suggested weekly frequency (days per week) — guidance, not a rule. */
  weeklyFrequency: { min: number; max: number }
}

export const TRACKS: Track[] = [
  {
    id: 'fundamentals',
    name: 'Fundamentals & Swara Accuracy',
    shortName: 'Fundamentals',
    description: 'Posture, finger placement, clean note production, swara accuracy across registers.',
    icon: '🗺️',
    weeklyFrequency: { min: 7, max: 7 },
  },
  {
    id: 'alankars',
    name: 'Alankars & Patterns',
    shortName: 'Alankars',
    description: 'Systematic technical patterns that build finger independence and fluency.',
    icon: '🎶',
    weeklyFrequency: { min: 3, max: 5 },
  },
  {
    id: 'breath',
    name: 'Breath & Tone',
    shortName: 'Breath',
    description: 'Continuous breath awareness, tone consistency, dynamics and phrase support.',
    icon: '🫁',
    weeklyFrequency: { min: 5, max: 7 },
  },
  {
    id: 'taal',
    name: 'Rhythm & Taal',
    shortName: 'Taal',
    description: 'Pulse, laya, taal cycles, matras and vibhags, played not just read.',
    icon: '🥁',
    weeklyFrequency: { min: 2, max: 4 },
  },
  {
    id: 'theory',
    name: 'Music Theory',
    shortName: 'Theory',
    description: 'Saptak, swaras, thaats, ragas structures — always tied to playing.',
    icon: '🏛️',
    weeklyFrequency: { min: 1, max: 3 },
  },
  {
    id: 'ragas',
    name: 'Raga Learning',
    shortName: 'Ragas',
    description: 'Aaroh-avaroh, pakads, phrases, and improvisation within each raga.',
    icon: '🎵',
    weeklyFrequency: { min: 3, max: 5 },
  },
  {
    id: 'ornaments',
    name: 'Ornamentation',
    shortName: 'Ornaments',
    description: 'Meend, kan swar, murki, gamak, andolan — raga-appropriate expression.',
    icon: '✨',
    weeklyFrequency: { min: 1, max: 4 },
  },
  {
    id: 'repertoire',
    name: 'Compositions & Repertoire',
    shortName: 'Repertoire',
    description: 'Bandishes, gats and melodies — learned by ear and by notation.',
    icon: '📜',
    weeklyFrequency: { min: 2, max: 4 },
  },
  {
    id: 'listening',
    name: 'Listening & Ear Training',
    shortName: 'Listening',
    description: 'Active listening: swaras, intervals, phrases, taals and raga identity.',
    icon: '👂',
    weeklyFrequency: { min: 2, max: 4 },
  },
  {
    id: 'improvisation',
    name: 'Improvisation',
    shortName: 'Improvisation',
    description: 'From memorized sequences to free creation inside raga grammar.',
    icon: '🧭',
    weeklyFrequency: { min: 2, max: 4 },
  },
]

// ─── Phases ──────────────────────────────────────────────────────────────────

export type PhaseId =
  | 'phase-0'  // Initial assessment & foundation audit
  | 'phase-1'  // Foundational control (months 1–6)
  | 'phase-2'  // Technical fluency (months 7–12)
  | 'phase-3'  // Intermediate musical development (year 2, H1)
  | 'phase-4'  // Intermediate performance & expression (year 2, H2)
  | 'phase-5'  // Advanced musical development (year 3)
  | 'phase-6'  // Continued development & independence (years 4–5+)

export interface Phase {
  id: PhaseId
  name: string
  tagline: string
  /** Indicative position only — never a deadline. */
  indicativeTimeline: string
  icon: string
}

export const PHASES: Phase[] = [
  { id: 'phase-0', name: 'Assessment & Foundation Audit', tagline: 'Find your real starting point — nothing assumed.', indicativeTimeline: 'First days', icon: '🧭' },
  { id: 'phase-1', name: 'Foundational Control', tagline: 'Clean notes, basic patterns, fundamental concepts.', indicativeTimeline: 'Months 1–6', icon: '🌱' },
  { id: 'phase-2', name: 'Technical Fluency', tagline: 'Fluent patterns, registers, first ragas and taal.', indicativeTimeline: 'Months 7–12', icon: '💪' },
  { id: 'phase-3', name: 'Intermediate Musical Development', tagline: 'Raga grammar, ornaments, compositions, basics of alap.', indicativeTimeline: 'Year 2 · first half', icon: '🎼' },
  { id: 'phase-4', name: 'Performance & Expression', tagline: 'Ornamented phrases, dynamics, accompaniment, independence.', indicativeTimeline: 'Year 2 · second half', icon: '🎭' },
  { id: 'phase-5', name: 'Advanced Musical Development', tagline: 'Complex ragas, jod/jhala, advanced improvisation.', indicativeTimeline: 'Year 3', icon: '🏔️' },
  { id: 'phase-6', name: 'Musical Independence', tagline: 'The app becomes a planner, recorder and self-assessment aid.', indicativeTimeline: 'Years 4–5+', icon: '🦅' },
]

// ─── Goal states ─────────────────────────────────────────────────────────────

export type GoalStatus =
  | 'locked'              // prerequisites not met
  | 'available'           // prerequisites met, not yet started
  | 'in-progress'         // practice evidence exists but assessment criteria unmet
  | 'assessment-ready'    // enough practice evidence — time to assess
  | 'mastered'            // assessment criteria satisfied
  | 'needs-revision'      // previously mastered; evidence of deterioration
  | 'archived'            // optional / retired

// ─── Mastery criteria ────────────────────────────────────────────────────────

export type MasteryKind =
  /** Machine-verifiable: scored practice sessions meeting thresholds. */
  | 'score'
  /** Structured self-assessment rubric — for skills pitch detection can't judge. */
  | 'self'
  /** Both: machine evidence AND self-assessment rubric. */
  | 'mixed'
  /** Manual confirmation by the learner (recorded as override-style). */
  | 'manual'

export interface ScoreCriteria {
  /** Minimum session score (0-100). Default 80. */
  minScore?: number
  /** Minimum number of scored sessions. Default 3. */
  minSessions?: number
  /** Minimum number of distinct practice days. Default 3. */
  minDates?: number
}

export interface MasteryCriteria {
  kind: MasteryKind
  score?: ScoreCriteria
  /** Self-assessment checklist items — all must be affirmed. */
  rubric?: string[]
  /** Human-readable description of what "correct" sounds/feels like. */
  correctPerformance?: string
}

// ─── Goals ───────────────────────────────────────────────────────────────────

export type Difficulty = 1 | 2 | 3 | 4 | 5

export interface GoalContent {
  // Raga module (track F)
  thaat?: string
  /** e.g. 'audav-audav', 'audav-sampurna', 'shadav-sampurna' — asymmetric forms allowed. */
  jati?: string
  aroha?: string
  avaroha?: string
  vadi?: string
  samvadi?: string
  pakad?: string[]
  importantPhrases?: string[]
  characteristicMovements?: string[]
  notesToAvoid?: string[]
  /** Documented disagreements between sources — shown so learners know
   *  there isn't one universally "correct" version. */
  sourceNotes?: string[]
  /** Listening / transcription assignment text. */
  listeningAssignment?: string
  // Composition / repertoire piece (track H)
  piece?: {
    name: string
    raga?: string
    taal?: string
    composerOrSource?: string
    sourceUrl?: string
    /** Sargam notation lines (verified) — empty/null when awaiting content. */
    sargam?: string[]
    /** Bansuri-specific adaptation notes (register, meend, breath). */
    bansuriNotes?: string
    /** 'ready' = notation verified; 'awaiting-content' = documented but
     *  notation not yet transcribed/verified. */
    status: 'ready' | 'awaiting-content'
  }
  // Generic extra guidance lines
  tips?: string[]
}

export interface CurriculumGoal {
  id: string
  track: TrackId
  phase: PhaseId
  title: string
  /** What am I learning? */
  objective: string
  /** Why is this important? */
  why: string
  /** What will I be able to do after mastering it? */
  outcome?: string
  /** Prerequisite goal ids — unlocks only when ALL are mastered (or ongoing-satisfied). */
  prerequisites: string[]
  /** Practice targets that feed machine-assessed progress. */
  targets: CourseTarget[]
  mastery: MasteryCriteria
  /** Estimated learning duration — an estimate only, never a deadline. */
  estimatedDays: number
  difficulty: Difficulty
  icon: string
  /** Structured content for raga/composition/etc. modules. */
  content?: GoalContent
  /** Common mistakes to watch for. */
  commonMistakes?: string[]
  /** What becomes available after mastering this. */
  unlocksHint?: string
  /** Lifetime/ongoing goal — revisited forever, not a one-time mastery. */
  ongoing?: boolean
}

// ─── Progress state ──────────────────────────────────────────────────────────

export interface GoalProgress {
  /** Scored sessions attributed to this goal (all-time). */
  sessions: number
  /** Distinct practice dates (YYYY-MM-DD), all-time. */
  dates: string[]
  scoreSum: number
  scoreCount: number
  bestScore: number
  /** Rolling window of recent session scores (max 12) — used for mastery avg. */
  recentScores: number[]
  lastDate: string | null
  /** Self-assessment submissions: rubric item index → affirmed. */
  selfAssessments: { date: string; affirmed: boolean[]; note?: string }[]
  /** Manual override — recorded separately from demonstrated mastery. */
  manualMastered: boolean
  manualMasteredDate: string | null
  /** Set when the learner marks a mastered goal for revision. */
  revisionFlagged: boolean
  /** ISO timestamp of first practice. */
  startedAt: string | null
}

export interface CurriculumState {
  goals: Record<string, GoalProgress>
  /** Minutes available per practice day — feeds the weekly planner. */
  minutesPerDay: number
  /** Days per week the learner intends to practice. */
  practiceDaysPerWeek: number
  /** Initial assessment completed flag. */
  assessmentComplete: boolean
  /** Goal ids the learner chose to skip/archive. */
  archived: string[]
}

export const EMPTY_CURRICULUM_STATE: CurriculumState = {
  goals: {},
  minutesPerDay: 30,
  practiceDaysPerWeek: 6,
  assessmentComplete: false,
  archived: [],
}

export function emptyGoalProgress(): GoalProgress {
  return {
    sessions: 0,
    dates: [],
    scoreSum: 0,
    scoreCount: 0,
    bestScore: 0,
    recentScores: [],
    lastDate: null,
    selfAssessments: [],
    manualMastered: false,
    manualMasteredDate: null,
    revisionFlagged: false,
    startedAt: null,
  }
}
