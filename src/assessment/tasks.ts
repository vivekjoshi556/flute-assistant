import type { AssessmentTask } from './types'

// ─── Baseline assessment tasks ───────────────────────────────────────────────
// Ordered simplest → hardest. Each produces machine-measurable metrics where
// possible; capture-only tasks feed self/teacher review instead.
//
// NOTE: `auditGoalId` links each task to the Phase-0 audit goal it feeds.
// Octave offsets are relative to the user's configured baseOctave (madhya=5).

export const ASSESSMENT_TASKS: AssessmentTask[] = [
  {
    id: 'asm-swaras-asc',
    kind: 'swaras',
    title: 'Swaras — Ascending',
    instruction: 'Play the seven shuddha swaras ascending, one breath, steady tempo.',
    prompt: 'Sa Re Ga Ma Pa Dha Ni Sa(taar)',
    sargamText: 'S R G M P D N S′',
    expected: [
      { note: 'SA' }, { note: 'RE' }, { note: 'GA' }, { note: 'MA' },
      { note: 'PA' }, { note: 'DHA' }, { note: 'NI' }, { note: 'SA', octaveOffset: 1 },
    ],
    auditGoalId: 'audit-note-accuracy',
    estimatedSeconds: 12,
  },
  {
    id: 'asm-swaras-desc',
    kind: 'swaras',
    title: 'Swaras — Descending',
    instruction: 'Play the seven swaras descending from taar Sa back to madhya Sa.',
    prompt: 'Sa(taar) Ni Dha Pa Ma Ga Re Sa',
    sargamText: 'S′ N D P M G R S',
    expected: [
      { note: 'SA', octaveOffset: 1 }, { note: 'NI' }, { note: 'DHA' }, { note: 'PA' },
      { note: 'MA' }, { note: 'GA' }, { note: 'RE' }, { note: 'SA' },
    ],
    auditGoalId: 'audit-note-accuracy',
    estimatedSeconds: 12,
  },
  {
    id: 'asm-sustained-sa',
    kind: 'sustained',
    title: 'Sustained Sa',
    instruction: 'Hold Madhya Sa for as long as you comfortably can — aim for 15+ seconds. Keep the pitch perfectly steady.',
    prompt: 'Hold Sa — do not let it sag flat or sharpen.',
    sargamText: 'S ————',
    targetNote: { note: 'SA' },
    auditGoalId: 'audit-breath-tone',
    estimatedSeconds: 15,
  },
  {
    id: 'asm-alankar-palta',
    kind: 'alankar',
    title: 'Alankar — Paltaa',
    instruction: 'Play the classic paltaa alankar: Sa Re Sa, Re Ga Re, Ga Ma Ga … up the saptak.',
    prompt: 'Sa Re Sa · Re Ga Re · Ga Ma Ga · Ma Pa Ma · Pa Dha Pa · Dha Ni Dha · Ni Sa(Ni) Ni · Sa(taar) Ni Sa(taar)',
    sargamText: 'S R S | R G R | G M G | M P M | P D P | D N D | N S N | S′ N S′',
    expected: [
      { note: 'SA' }, { note: 'RE' }, { note: 'SA' },
      { note: 'RE' }, { note: 'GA' }, { note: 'RE' },
      { note: 'GA' }, { note: 'MA' }, { note: 'GA' },
      { note: 'MA' }, { note: 'PA' }, { note: 'MA' },
      { note: 'PA' }, { note: 'DHA' }, { note: 'PA' },
      { note: 'DHA' }, { note: 'NI' }, { note: 'DHA' },
      { note: 'NI' }, { note: 'SA' }, { note: 'NI' },
      { note: 'SA', octaveOffset: 1 }, { note: 'NI' }, { note: 'SA', octaveOffset: 1 },
    ],
    auditGoalId: 'audit-scales-patterns',
    estimatedSeconds: 25,
  },
  {
    id: 'asm-register-jumps',
    kind: 'register',
    title: 'Register Jumps',
    instruction: 'Hop between madhya and taar Sa (and back), then try Re and Ga octaves. Blow with speed, not force.',
    prompt: 'Sa(madhya) → Sa(taar) → Sa(madhya) · Re(m) → Re(t) → Re(m) · Ga(m) → Ga(t) → Ga(m)',
    sargamText: 'S ↕ S′ · R ↕ R′ · G ↕ G′',
    expected: [
      { note: 'SA' }, { note: 'SA', octaveOffset: 1 }, { note: 'SA' },
      { note: 'RE' }, { note: 'RE', octaveOffset: 1 }, { note: 'RE' },
      { note: 'GA' }, { note: 'GA', octaveOffset: 1 }, { note: 'GA' },
    ],
    auditGoalId: 'audit-register-ornaments',
    estimatedSeconds: 15,
  },
  {
    id: 'asm-phrase',
    kind: 'phrase',
    title: 'Melodic Phrase (baseline capture)',
    instruction: 'Play any short melodic phrase or song you already know — 10–30 seconds. This is captured for comparison later, not scored automatically.',
    prompt: 'Play something you know — a phrase, a song beginning, anything musical.',
    sargamText: '♪ your phrase ♪',
    auditGoalId: 'audit-compositions',
    estimatedSeconds: 30,
    selfReview: [
      'I stayed in tune throughout the phrase',
      'My rhythm was steady — no rushing or dragging',
      'The phrase had a clear beginning and ending',
      'I could sing this phrase back from memory',
    ],
  },
  {
    id: 'asm-pulse',
    kind: 'pulse',
    title: 'Steady Pulse',
    instruction: 'Play Sa steadily, keeping an even pulse for ~20 seconds — like a slow taala. Evenness matters more than speed.',
    prompt: 'Sa Sa Sa Sa … — perfectly even, no rushing or dragging.',
    sargamText: 'S S S S S …',
    auditGoalId: 'audit-rhythm-theory',
    estimatedSeconds: 20,
    selfReview: [
      'My pulse stayed even for the whole exercise',
      'I did not speed up toward the end',
      'I could feel the beat without a metronome',
      'I can count a simple cycle (e.g., 7 or 16 beats) without losing place',
    ],
  },
]

export function getAssessmentTask(id: string): AssessmentTask | undefined {
  return ASSESSMENT_TASKS.find((t) => t.id === id)
}
