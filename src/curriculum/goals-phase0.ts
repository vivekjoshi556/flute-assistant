import type { CurriculumGoal } from './types'
import { ex, guided, scale, al, sg, selfM, manualM, mixedM, freePlay } from './helpers'

// ─── Phase 0 — Initial Assessment & Foundation Audit ─────────────────────────
// ~6 months of practice assumed, but nothing is assumed mastered. Each audit
// goal produces evidence that seeds the rest of the curriculum.

export const ASSESSMENT_GOALS: CurriculumGoal[] = [
  {
    id: 'audit-note-accuracy',
    track: 'fundamentals',
    phase: 'phase-0',
    title: 'Audit — Note Accuracy & Stability',
    objective: 'Measure how accurately and consistently you produce each swar.',
    why: 'Six months of practice means some notes are solid and some are not. This audit finds which — so you never re-drill what you already own.',
    outcome: 'A per-swar accuracy profile that personalizes your starting point.',
    prerequisites: [],
    targets: [guided('random'), ex('swar-seven-notes'), ex('swar-recognition')],
    mastery: mixedM(
      { minScore: 70, minSessions: 2, minDates: 2 },
      ['I completed at least two guided/random-note sessions', 'I noted which swaras felt unstable'],
      'Play random swaras with the guided trainer; the score reflects real accuracy.',
    ),
    estimatedDays: 2,
    difficulty: 1,
    icon: '🎯',
  },
  {
    id: 'audit-breath-tone',
    track: 'breath',
    phase: 'phase-0',
    title: 'Audit — Breath & Tone',
    objective: 'Test sustained-note control, pitch stability and even tone.',
    why: 'Breath is the engine of everything else. Before building on it, know whether your long tones hold pitch or drift.',
    outcome: 'Baseline for breath control goals; long-tone targets calibrated to reality.',
    prerequisites: [],
    targets: [ex('breath-long-tones'), ex('breath-sa-marathon'), ex('laya-long-tones')],
    mastery: mixedM(
      { minScore: 65, minSessions: 2, minDates: 2 },
      ['I can sustain Sa for the target duration', 'My pitch stays stable during the hold'],
      'Hold notes evenly; drift or wavering shows up as instability in the feedback.',
    ),
    estimatedDays: 2,
    difficulty: 1,
    icon: '🫁',
  },
  {
    id: 'audit-scales-patterns',
    track: 'fundamentals',
    phase: 'phase-0',
    title: 'Audit — Scales & Basic Patterns',
    objective: 'Test ascending/descending scale control and simple alankar fluency.',
    why: 'Scales and early alankars reveal finger-transition reliability and register control.',
    outcome: 'Decides whether you start at basic transitions or jump to pattern work.',
    prerequisites: [],
    targets: [scale('ascending'), scale('descending'), al('s3-ascending'), al('classic-paltaa'), sg('full-scale-up'), sg('full-scale-down')],
    mastery: mixedM(
      { minScore: 70, minSessions: 2, minDates: 2 },
      ['I played both scale directions', 'I played at least one alankar or sargam sequence'],
      'Clean note order at a comfortable tempo; hesitation and wrong notes count against you.',
    ),
    estimatedDays: 3,
    difficulty: 2,
    icon: '🎼',
  },
  {
    id: 'audit-rhythm-theory',
    track: 'taal',
    phase: 'phase-0',
    title: 'Audit — Rhythm & Basic Theory',
    objective: 'Check pulse steadiness and recall of swara/thaat/raag basics.',
    why: 'Rhythm and theory progress independently of finger technique — audit them separately.',
    outcome: 'Baseline for the taal and theory tracks.',
    prerequisites: [],
    targets: [ex('taal-sam-pulse'), ex('taal-sargam-cycle'), ex('taal-rupak'), ex('laya-acceleration')],
    mastery: selfM(
      [
        'I can keep a steady pulse on Sa for one full cycle',
        'I can name the seven swaras and their komal/tivra forms',
        'I can state what a thaat and a pakad are',
      ],
      'Steady beat without rushing or dragging; theory answers show real understanding, not guessing.',
    ),
    estimatedDays: 2,
    difficulty: 2,
    icon: '🥁',
  },
  {
    id: 'audit-compositions',
    track: 'repertoire',
    phase: 'phase-0',
    title: 'Audit — Familiar Material',
    objective: 'Inventory what you can already play — songs, gats, phrases.',
    why: 'You may already know pieces the curriculum would otherwise make you "learn" again.',
    outcome: 'Repertoire baseline; pieces you already own get marked as revision goals.',
    prerequisites: [],
    targets: [freePlay()],
    mastery: selfM(
      [
        'I listed at least one piece or phrase I can already play',
        'I noted which ragas or tunes feel familiar',
      ],
      'Honest inventory — partial knowledge counts as "partially mastered", not mastered.',
    ),
    estimatedDays: 1,
    difficulty: 1,
    icon: '📜',
  },
  {
    id: 'audit-register-ornaments',
    track: 'fundamentals',
    phase: 'phase-0',
    title: 'Audit — Register & Transitions',
    objective: 'Probe lower/middle/upper register control and note-to-note transitions.',
    why: 'Register jumps and fast transitions are the most common hidden weakness after six months.',
    outcome: 'Places you correctly in the register-development goals.',
    prerequisites: [],
    targets: [ex('breath-octave-jump'), ex('meend-adjacent'), guided('ascending'), guided('descending')],
    mastery: mixedM(
      { minScore: 65, minSessions: 2, minDates: 2 },
      ['I attempted both lower and upper register notes', 'I can tell when a transition breaks'],
      'Register consistency matters more than speed — clean octave changes beat fast sloppy ones.',
    ),
    estimatedDays: 2,
    difficulty: 2,
    icon: '🪜',
  },
]

/** Phase-0 audits have no prerequisites — they can all run in parallel. */
export const PHASE0_IDS = ASSESSMENT_GOALS.map((g) => g.id)

// Re-export for convenience
export { sg, al, ex, guided, manualM }
