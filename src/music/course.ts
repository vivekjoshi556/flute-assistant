// ─── Guided Practice Course ──────────────────────────────────────────────────
// A structured riyaz path: daily alankar warm-up (forever), then staged steps —
// foundations → alankars/sargams → ornamentation → thaats → raags → taal →
// mastery. Each step needs several *consecutive* practice days plus a score
// threshold, then one clean "checkpoint" run to complete. Nothing is locked —
// the course only suggests; free practice is always allowed.

import type { GuidedExerciseType, PracticeSession } from '../types'

export type CourseStageId =
  | 'daily'
  | 'foundations'
  | 'alankars'
  | 'ornamentation'
  | 'thaats'
  | 'raags'
  | 'taal'
  | 'mastery'

export const COURSE_STAGES: {
  id: CourseStageId
  name: string
  tagline: string
  icon: string
}[] = [
  { id: 'daily', name: 'Daily Warm-ups', tagline: 'Lifetime fundamentals — streaks forever, never "done"', icon: '☀️' },
  { id: 'foundations', name: 'Foundations', tagline: 'Breath, Sa, and the shuddha saptak', icon: '🌱' },
  { id: 'alankars', name: 'Alankars & Sargams', tagline: 'Structured patterns that build finger memory', icon: '🎶' },
  { id: 'ornamentation', name: 'Ornamentation', tagline: 'Meend, khatka, murki, gamak, andolan, taan', icon: '✨' },
  { id: 'thaats', name: 'Thaats', tagline: 'The ten parent scales of Hindustani music', icon: '🏛️' },
  { id: 'raags', name: 'Raags', tagline: 'Real melodies — pakads, vadi phrases, aaroh-avaroh', icon: '🎵' },
  { id: 'taal', name: 'Taal & Laya', tagline: 'Rhythm cycles and tempo control', icon: '🥁' },
  { id: 'mastery', name: 'Mastery', tagline: 'Long palta, zigzag, weak spots — lifetime work', icon: '🏔️' },
]

export type CourseTargetKind =
  | 'sargam'
  | 'alankar'
  | 'exercise'
  | 'guided'
  | 'scale'
  | 'difficult-notes'
  | 'free'

export interface CourseTarget {
  kind: CourseTargetKind
  /** sargamId / alankarId / exerciseId / guidedType / scale direction */
  id?: string
}

export interface CourseStep {
  id: string
  stage: CourseStageId
  title: string
  /** What to do and why — in a teacher's voice. */
  guidance: string
  icon: string
  target: CourseTarget
  /** Consecutive practice days required before checkpoint. */
  requiredDays: number
  /** Average score (0-100) needed to be eligible for checkpoint. */
  passScore: number
  /** One clean session at/above passScore completes the step. */
  checkpointNote?: string
  /** Ongoing practices (warm-ups, weak-spot work, free play) track streaks
   *  and scores forever but never complete and never gate the course. */
  ongoing?: boolean
}

export const COURSE_STEPS: CourseStep[] = [
  // ── Stage 0: Daily warm-ups — lifetime practice, never "done" ──────────
  {
    id: 'd-long-tones',
    stage: 'daily',
    title: 'Long Tone Scale',
    guidance:
      'The forever exercise: hold each swar with perfectly even sound. The hold target starts at 8s and grows to 30s as you earn it — do a little every day for the rest of your playing life.',
    icon: '🫁',
    target: { kind: 'exercise', id: 'breath-long-tones' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },
  {
    id: 'd-sa-marathon',
    stage: 'daily',
    title: 'Sa Marathon',
    guidance:
      'Ten seconds on Sa, pitch perfectly steady. If it wavers you are pushing too hard — this is a daily breath-check, not a test to pass.',
    icon: '🎯',
    target: { kind: 'exercise', id: 'breath-sa-marathon' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },
  {
    id: 'd-daily-warmup',
    stage: 'daily',
    title: 'Daily Warm-Up Routine',
    guidance:
      'Full playable range — lower Pa up to higher Pa and back — slowly, tone over speed. The traditional riyaz opener; five minutes here makes everything after it easier.',
    icon: '☀️',
    target: { kind: 'exercise', id: 'routine-warmup' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },
  {
    id: 'd-octave-jumps',
    stage: 'daily',
    title: 'Register Jumps',
    guidance:
      'Hop between madhya and taar Sa (and Re, Ga). Breath speed, not force — revisit whenever octave jumps feel unreliable.',
    icon: '🪜',
    target: { kind: 'exercise', id: 'breath-octave-jump' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },

  // ── Stage 1: Foundations ────────────────────────────────────────────────
  {
    id: 'f-seven-swaras',
    stage: 'foundations',
    title: 'The Seven Swaras',
    guidance:
      'Play Sa Re Ga Ma Pa Dha Ni in order, cleanly, one breath per phrase. This is the map of your instrument — know it by heart.',
    icon: '🗺️',
    target: { kind: 'exercise', id: 'swar-seven-notes' },
    requiredDays: 3,
    passScore: 75,
  },
  {
    id: 'f-scale-asc',
    stage: 'foundations',
    title: 'Scale Trainer — Ascending',
    guidance:
      'The shuddha saptak going up. Watch the two narrow gaps: Ga→Ma and Ni→Ṡa. Slow is fine — clean is mandatory.',
    icon: '⬆️',
    target: { kind: 'scale', id: 'ascending' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 'f-scale-desc',
    stage: 'foundations',
    title: 'Scale Trainer — Descending',
    guidance:
      'Coming back down is harder than going up — it needs controlled breath release. Do not let notes sag flat on the way down.',
    icon: '⬇️',
    target: { kind: 'scale', id: 'descending' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 'f-sargam-up',
    stage: 'foundations',
    title: 'Sargam — Full Scale Up',
    guidance:
      'Same saptak, now as a named sargam sequence. Saying the swaras in your head while playing wires note-names to finger positions.',
    icon: '🪈',
    target: { kind: 'sargam', id: 'full-scale-up' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 'f-sargam-down',
    stage: 'foundations',
    title: 'Sargam — Full Scale Down',
    guidance:
      'Descending sargam from taar Sa home. This is the avroh every raag phrase eventually needs.',
    icon: '🪈',
    target: { kind: 'sargam', id: 'full-scale-down' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 'f-sargam-return',
    stage: 'foundations',
    title: 'Sargam — Return Home',
    guidance:
      'Pa–Ma–Ga–Re–Sa. Short, simple, and it trains your ear to hear intervals in reverse — a skill you will use forever.',
    icon: '🏠',
    target: { kind: 'sargam', id: 'return-home' },
    requiredDays: 3,
    passScore: 75,
  },

  // ── Stage 2: Alankars & Sargams ────────────────────────────────────────
  {
    id: 'a-sliding-3-asc',
    stage: 'alankars',
    title: 'Sliding Triplets — Ascending',
    guidance:
      'Groups of three climbing the saptak: Sa Re Ga, Re Ga Ma… Alankars are the gym of bansuri — they look mechanical but they build the finger independence everything else needs.',
    icon: '🔺',
    target: { kind: 'alankar', id: 's3-ascending' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'a-sliding-3-desc',
    stage: 'alankars',
    title: 'Sliding Triplets — Descending',
    guidance:
      'Same groups, coming down: Ṡa Ni Dha, Ni Dha Pa… Descending alankars teach breath control as much as fingers.',
    icon: '🔻',
    target: { kind: 'alankar', id: 's3-descending' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'a-double-notes',
    stage: 'alankars',
    title: 'Double Notes',
    guidance:
      'Every swar twice: Sa Sa Re Re Ga Ga… Simple-looking, but holding each note twice evenly is a real tone test.',
    icon: '2️⃣',
    target: { kind: 'alankar', id: 'classic-double-note' },
    requiredDays: 4,
    passScore: 80,
  },
  {
    id: 'a-paltaa',
    stage: 'alankars',
    title: 'Classic Paltaa',
    guidance:
      'THE alankar: Sa Re Sa, Re Ga Re, Ga Ma Ga… This is what every bansuri class starts a student on. It never leaves your practice — this step just means you have it under control.',
    icon: '🔁',
    target: { kind: 'alankar', id: 'classic-paltaa' },
    requiredDays: 5,
    passScore: 80,
    checkpointNote: 'Play it once completely clean — that is your checkpoint.',
  },
  {
    id: 'a-updown-pairs',
    stage: 'alankars',
    title: 'Up-Down Pairs',
    guidance:
      'Three up, one back: Sa Re Ga Re, Re Ga Ma Ga… Direction changes are where most beginners lose the thread — stay relaxed.',
    icon: '↕️',
    target: { kind: 'alankar', id: 'classic-updown-pairs' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'a-skip-one',
    stage: 'alankars',
    title: 'Skip-One Alankar',
    guidance:
      'Leap over one swar each time: Sa Ga, Re Ma, Ga Pa… Interval jumps train your ear AND your fingers — the notes you skip are the ones you must hear.',
    icon: '⏭️',
    target: { kind: 'alankar', id: 'skip-one-asc' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'a-permutation',
    stage: 'alankars',
    title: 'Permutation Pattern (1-2-4-3)',
    guidance:
      'A scrambled order applied to every window of the scale — exactly how permutation alankars are drilled in class. Your fingers learn the pattern, not just the notes.',
    icon: '🔀',
    target: { kind: 'exercise', id: 'alankar-perm-drill' },
    requiredDays: 5,
    passScore: 75,
  },
  {
    id: 'a-sargam-zigzag',
    stage: 'alankars',
    title: 'Sargam — Zigzag',
    guidance:
      'Up two, down one across the octave. Bridges registers — the alankar-like sargam that prepares you for real phrases.',
    icon: '〰️',
    target: { kind: 'sargam', id: 'zigzag' },
    requiredDays: 4,
    passScore: 80,
  },

  // ── Stage 3: Ornamentation ──────────────────────────────────────────────
  {
    id: 'o-meend-adjacent',
    stage: 'ornamentation',
    title: 'Meend — Adjacent Notes',
    guidance:
      'Slide between neighboring swaras without tonguing — the soul of bansuri sound. Start slow; the slide should be one unbroken breath.',
    icon: '🌊',
    target: { kind: 'exercise', id: 'meend-adjacent' },
    requiredDays: 4,
    passScore: 70,
    checkpointNote: 'A clean, unbroken slide on every pair is the checkpoint.',
  },
  {
    id: 'o-meend-skip',
    stage: 'ornamentation',
    title: 'Meend — Skipping Intervals',
    guidance:
      'Now glide Sa–Ga, Ga–Pa, Pa–Dha… Bigger intervals need steadier air. If the note breaks, you are moving the fingers too fast for your breath.',
    icon: '🌊',
    target: { kind: 'exercise', id: 'meend-skip-notes' },
    requiredDays: 4,
    passScore: 70,
  },
  {
    id: 'o-kan-swar',
    stage: 'ornamentation',
    title: 'Kan Swar — Grace Notes',
    guidance:
      'Touch Re before Ga, Ga before Ma — a flicker, not a note. Kan swar is what separates "playing notes" from "making music".',
    icon: '✨',
    target: { kind: 'exercise', id: 'meend-kan-swar' },
    requiredDays: 4,
    passScore: 70,
  },
  {
    id: 'o-khatka',
    stage: 'ornamentation',
    title: 'Khatka — Rapid Turn',
    guidance:
      'Re–Sa–Ni–Sa and Dha–Pa–Ma–Pa: crisp, rhythmic turns around Pa and Sa. Think of a quick shake — relaxed wrist, firm fingers.',
    icon: '🌀',
    target: { kind: 'exercise', id: 'khatka-basic' },
    requiredDays: 4,
    passScore: 70,
  },
  {
    id: 'o-murki',
    stage: 'ornamentation',
    title: 'Murki — Delicate Swirl',
    guidance:
      'Ga–Ma–Ga–Re–Ga: a light decorative swirl. Murki should sparkle — if it sounds heavy, your fingers are pressing too hard.',
    icon: '🪶',
    target: { kind: 'exercise', id: 'murki-basic' },
    requiredDays: 4,
    passScore: 70,
  },
  {
    id: 'o-gamak',
    stage: 'ornamentation',
    title: 'Gamak — Heavy Oscillation',
    guidance:
      'Strong rhythmic oscillation Sa↔Re, then Ma↔Pa. Gamak comes from diaphragmatic pulse — practice it slowly and evenly before speeding up.',
    icon: '〰️',
    target: { kind: 'exercise', id: 'gamak-basic' },
    requiredDays: 5,
    passScore: 70,
  },
  {
    id: 'o-andolan',
    stage: 'ornamentation',
    title: 'Andolan — The Sway',
    guidance:
      'Slow microtonal sway around komal Ga, then komal Dha. Andolan is the heartbeat of Darbari and Todi — subtle, controlled, never wide.',
    icon: '🌊',
    target: { kind: 'exercise', id: 'andolan-combo' },
    requiredDays: 5,
    passScore: 70,
  },
  {
    id: 'o-taan',
    stage: 'ornamentation',
    title: 'Taan — Fast Run',
    guidance:
      'Rapid Sa Re Ga Ma Pa and back. Speed is the LAST thing to add — first make every note speak clearly at medium tempo.',
    icon: '⚡',
    target: { kind: 'exercise', id: 'ornament-taan' },
    requiredDays: 5,
    passScore: 70,
  },

  // ── Stage 4: Thaats ─────────────────────────────────────────────────────
  {
    id: 't-bilawal',
    stage: 'thaats',
    title: 'Bilawal Thaat',
    guidance:
      'All shuddha — the reference thaat. Every raag you learn is measured against Bilawal\'s pure sound.',
    icon: '⚪',
    target: { kind: 'exercise', id: 'thaat-bilawal' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 't-kalyan',
    stage: 'thaats',
    title: 'Kalyan Thaat',
    guidance:
      'Teevra Ma with everything else shuddha — the thaat of Yaman. That one raised Ma changes the whole mood to something luminous.',
    icon: '🟡',
    target: { kind: 'exercise', id: 'thaat-kalyan' },
    requiredDays: 4,
    passScore: 80,
  },
  {
    id: 't-khamaj',
    stage: 'thaats',
    title: 'Khamaj Thaat',
    guidance:
      'Only komal Ni is altered — light, romantic, and the home thaat of Khamaj and Des. One komal note, completely different world.',
    icon: '💛',
    target: { kind: 'exercise', id: 'thaat-khamaj' },
    requiredDays: 3,
    passScore: 80,
  },
  {
    id: 't-bhairav',
    stage: 'thaats',
    title: 'Bhairav Thaat',
    guidance:
      'Komal Re and komal Dha — grave and majestic. This is the sound of dawn; play it slowly and let it settle.',
    icon: '🌅',
    target: { kind: 'exercise', id: 'thaat-bhairav' },
    requiredDays: 4,
    passScore: 80,
  },
  {
    id: 't-kafi',
    stage: 'thaats',
    title: 'Kafi Thaat',
    guidance:
      'Komal Ga and komal Ni — the wistful, devotional thaat behind countless bhajans. Gentle fingers, gentle heart.',
    icon: '💜',
    target: { kind: 'exercise', id: 'thaat-kafi' },
    requiredDays: 4,
    passScore: 80,
  },
  {
    id: 't-asavari',
    stage: 'thaats',
    title: 'Asavari Thaat',
    guidance:
      'Three komal swaras — Ga, Dha, Ni. The thaat of Darbari: dignified sorrow. If your half-holes are still shaky, revisit the komal drills first.',
    icon: '💙',
    target: { kind: 'exercise', id: 'thaat-asavari' },
    requiredDays: 5,
    passScore: 80,
  },

  // ── Stage 5: Raags ──────────────────────────────────────────────────────
  {
    id: 'r-bhupali',
    stage: 'raags',
    title: 'Raag Bhupali',
    guidance:
      'Your first real raag — pentatonic, serene, devotional. Learn its aaroh-avaroh, then its pakad: the catch-phrase that IS the raag.',
    icon: '🕊️',
    target: { kind: 'exercise', id: 'raag-bhupali-aaroh' },
    requiredDays: 5,
    passScore: 80,
    checkpointNote: 'Play the pakad from memory — that is the checkpoint.',
  },
  {
    id: 'r-yaman',
    stage: 'raags',
    title: 'Raag Yaman',
    guidance:
      'The most famous raag in North India — teevra Ma is its soul. Start with the pakad Ni Re Ga Re Ga Ma(t) Pa until it feels inevitable.',
    icon: '🌅',
    target: { kind: 'exercise', id: 'raag-yaman-pakad' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-yaman-full',
    stage: 'raags',
    title: 'Yaman — Full Aaroh-Avaroh',
    guidance:
      'Now the complete ascent and descent with teevra Ma. This is the version you will actually perform — pakad first, scale as its skeleton.',
    icon: '🌇',
    target: { kind: 'exercise', id: 'raag-yaman-aaroh-avaroh' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-bhimpalasi',
    stage: 'raags',
    title: 'Raag Bhimpalasi',
    guidance:
      'Five notes, endless romance — Sa Re Ga Pa Dha. A perfect second pentatonic raag after Bhupali; notice how omitting Ma and Ni changes everything.',
    icon: '🌸',
    target: { kind: 'exercise', id: 'raag-bhimpalasi' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-kafi',
    stage: 'raags',
    title: 'Raag Kafi',
    guidance:
      'Komal Ga and komal Ni give Kafi its bhajan softness. This is your first komal-swar raag — go slow on the half-holes.',
    icon: '🙏',
    target: { kind: 'exercise', id: 'raag-kafi' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-bhairav',
    stage: 'raags',
    title: 'Raag Bhairav',
    guidance:
      'Komal Re and komal Dha — the raag of morning. Weighty, unhurried, devotional. If you can play this cleanly your half-hole technique is real.',
    icon: '🌄',
    target: { kind: 'exercise', id: 'raag-bhairav' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-asavari',
    stage: 'raags',
    title: 'Raag Asavari',
    guidance:
      'Three komal swaras and the doorstep of Darbari. Asavari demands the andolan you practiced — gentle sway on komal Ga and Dha.',
    icon: '🌊',
    target: { kind: 'exercise', id: 'raag-asavari' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-todi',
    stage: 'raags',
    title: 'Raag Todi',
    guidance:
      'The most altered scale in common practice — Re(k) Ga(k) Ma(t) Dha(k) all changed at once. Todi is earned slowly; every note deserves its full value.',
    icon: '🔥',
    target: { kind: 'exercise', id: 'raag-todi' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-malkauns',
    stage: 'raags',
    title: 'Raag Malkauns',
    guidance:
      'Pentatonic again but a different flavor — Sa Ni Dha Pa Ma. The monsoon raag; spacious phrases, long rests, deep calm.',
    icon: '⛈️',
    target: { kind: 'exercise', id: 'raag-malkauns' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'r-des',
    stage: 'raags',
    title: 'Raag Des',
    guidance:
      'Khamaj family with komal Ni — the sound of the first rains. A light raag that rewards relaxed, song-like phrasing.',
    icon: '🌧️',
    target: { kind: 'exercise', id: 'raag-des' },
    requiredDays: 5,
    passScore: 80,
  },

  // ── Stage 6: Taal & Laya ────────────────────────────────────────────────
  {
    id: 'ta-teentaal',
    stage: 'taal',
    title: 'Teentaal — 16 Beats',
    guidance:
      'The most common taal: 16 beats, sam at 1 and 13, khali at 5 and 9. Play one swar per beat — your swaras must learn to live inside rhythm.',
    icon: '🥁',
    target: { kind: 'exercise', id: 'taal-sargam-cycle' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'ta-jhaptal',
    stage: 'taal',
    title: 'Jhaptal — 10 Beats',
    guidance:
      'Asymmetric 2+3+2+3 feel. The lopsided cycle makes you actually think about where sam is — exactly the point.',
    icon: '🥁',
    target: { kind: 'exercise', id: 'taal-jhaptal' },
    requiredDays: 4,
    passScore: 75,
  },
  {
    id: 'ta-rupak',
    stage: 'taal',
    title: 'Rupak — 7 Beats',
    guidance:
      'The 3+2+2 cycle — everywhere in light classical and thumri. Short enough to memorize in a day, useful for a lifetime.',
    icon: '🥁',
    target: { kind: 'exercise', id: 'taal-rupak' },
    requiredDays: 3,
    passScore: 75,
  },
  {
    id: 'ta-laya',
    stage: 'taal',
    title: 'Laya Ladder',
    guidance:
      'Slow, medium, fast — the same saptak at three speeds, clean at every one. Real speed is just slow played more times.',
    icon: '🏃',
    target: { kind: 'exercise', id: 'laya-acceleration' },
    requiredDays: 4,
    passScore: 75,
  },

  // ── Stage 7: Mastery (lifetime work) ────────────────────────────────────
  {
    id: 'm-long-paltaa',
    stage: 'mastery',
    title: 'Long Paltaa',
    guidance:
      'The full up-and-down endurance pattern — 19 notes, one breath arc. This is the exercise that separates daily players from serious riyazis. Do it often, forever.',
    icon: '🏔️',
    target: { kind: 'sargam', id: 'long-paltaa' },
    requiredDays: 5,
    passScore: 85,
    checkpointNote: 'Complete it with 85%+ — that is a real milestone.',
  },
  {
    id: 'm-alankar-1',
    stage: 'mastery',
    title: 'Sargam Alankar (21 notes)',
    guidance:
      'The 21-note palta figure through the whole saptak — longer than any alankar you have done in this course. Breathe in phrases, not per note.',
    icon: '🎼',
    target: { kind: 'sargam', id: 'alankar-1' },
    requiredDays: 5,
    passScore: 80,
  },
  {
    id: 'm-difficult-notes',
    stage: 'mastery',
    title: 'Weak Spots Training',
    guidance:
      'Your personal weak-note sequence, built from your own session history. There is no finish line here — revisit whenever scores dip.',
    icon: '🎯',
    target: { kind: 'difficult-notes' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },
  {
    id: 'm-free',
    stage: 'mastery',
    title: 'Free Play & Exploration',
    guidance:
      'Play whatever you love — a raag phrase, a tune you are learning, just Sa long tones. Music lives here; technique serves it.',
    icon: '🎶',
    target: { kind: 'free' },
    requiredDays: 0,
    passScore: 0,
    ongoing: true,
  },
]

// ─── Daily warm-up: alankars are forever ─────────────────────────────────────

/** Core warm-up alankars, rotated daily so the same few never get stale. */
export const WARMUP_ALANKARS: { id: string; label: string }[] = [
  { id: 'classic-paltaa', label: 'Classic Paltaa' },
  { id: 'classic-double-note', label: 'Double Notes' },
  { id: 's3-ascending', label: 'Ascending Triplets' },
  { id: 's3-descending', label: 'Descending Triplets' },
  { id: 'classic-updown-pairs', label: 'Up-Down Pairs' },
  { id: 'classic-3-note-climb', label: 'Three-Note Climb' },
  { id: 's4-ascending', label: 'Ascending Quads' },
  { id: 'skip-one-asc', label: 'Skip-One Ascending' },
]

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0)
  return Math.floor((d.getTime() - start.getTime()) / 86400000)
}

/** Today's warm-up alankar — deterministic rotation by date. */
export function warmupAlankarFor(date: Date = new Date()): { id: string; label: string } {
  return WARMUP_ALANKARS[dayOfYear(date) % WARMUP_ALANKARS.length]
}

const DAILY_WARMUP_STEPS = COURSE_STEPS.filter(
  (s) => s.stage === 'daily' && s.ongoing,
)

/** One rotating suggestion from the daily warm-up practices. */
export function dailyWarmupFor(date: Date = new Date()): CourseStep | null {
  if (DAILY_WARMUP_STEPS.length === 0) return null
  return DAILY_WARMUP_STEPS[dayOfYear(date) % DAILY_WARMUP_STEPS.length]
}

// ─── Course state & progress ─────────────────────────────────────────────────

export interface StepProgress {
  /** Consecutive days this step was practiced (resets after a missed day). */
  streak: number
  lastDate: string | null
  scoreSum: number
  scoreCount: number
  /** Set once the checkpoint run is passed — permanent. */
  checkpointPassed: boolean
}

export interface CourseState {
  steps: Record<string, StepProgress>
  warmup: { streak: number; lastDate: string | null }
}

export const EMPTY_COURSE_STATE: CourseState = {
  steps: {},
  warmup: { streak: 0, lastDate: null },
}

function dateStr(d: Date = new Date()): string {
  return d.toISOString().slice(0, 10)
}

function yesterdayStr(): string {
  const d = new Date()
  d.setDate(d.getDate() - 1)
  return d.toISOString().slice(0, 10)
}

/** Advance a streak given the last practiced date. Same-day keeps it,
 *  yesterday extends it, anything older restarts at 1. */
function nextStreak(prev: { streak: number; lastDate: string | null }, today: string): number {
  if (prev.lastDate === today) return prev.streak
  if (prev.lastDate === yesterdayStr()) return prev.streak + 1
  return 1
}

export function emptyStepProgress(): StepProgress {
  return { streak: 0, lastDate: null, scoreSum: 0, scoreCount: 0, checkpointPassed: false }
}

export function stepProgress(state: CourseState, stepId: string): StepProgress {
  return state.steps[stepId] ?? emptyStepProgress()
}

export type StepStatus = 'completed' | 'ready' | 'in-progress' | 'available'

export interface StepStatusInfo {
  status: StepStatus
  /** average score across counted sessions */
  avgScore: number
  /** number of scored sessions recorded for this step */
  sessions: number
  /** consecutive-day streak for this step */
  streak: number
}

/** A step becomes checkpoint-eligible when its day-streak and average score
 *  meet the bar; one clean session then completes it permanently. */
export function stepStatus(
  state: CourseState,
  step: CourseStep,
  isCurrent: boolean,
): StepStatusInfo {
  const p = stepProgress(state, step.id)
  const avgScore = p.scoreCount > 0 ? p.scoreSum / p.scoreCount : 0
  const info: StepStatusInfo = {
    status: 'available',
    avgScore,
    sessions: p.scoreCount,
    streak: p.streak,
  }
  if (p.checkpointPassed) {
    info.status = 'completed'
  } else if (step.ongoing) {
    // Ongoing practices are never "ready" or "completed" — streak is the score.
    info.status = p.streak > 0 ? 'in-progress' : 'available'
  } else if (p.streak >= step.requiredDays && avgScore >= step.passScore) {
    info.status = 'ready'
  } else if (isCurrent || p.streak > 0) {
    info.status = 'in-progress'
  }
  return info
}

/** The first incomplete non-ongoing step in course order — today's focus.
 *  Ongoing warm-ups run in parallel and never block progression. */
export function currentStep(state: CourseState): CourseStep | null {
  for (const step of COURSE_STEPS) {
    if (step.ongoing) continue
    if (!stepProgress(state, step.id).checkpointPassed) return step
  }
  return null
}

export function completedCount(state: CourseState): number {
  return COURSE_STEPS.filter((s) => stepProgress(state, s.id).checkpointPassed).length
}

export function stageProgress(
  state: CourseState,
  stage: CourseStageId,
): { done: number; total: number } {
  const steps = COURSE_STEPS.filter((s) => s.stage === stage && !s.ongoing)
  return {
    done: steps.filter((s) => stepProgress(state, s.id).checkpointPassed).length,
    total: steps.length,
  }
}

// ─── Session → step matching ─────────────────────────────────────────────────

export function sessionScore(session: PracticeSession): number {
  return (
    session.sargamScore ??
    session.alankarScore ??
    session.exerciseScore ??
    session.averageAccuracy
  )
}

function targetMatchesSession(step: CourseStep, session: PracticeSession): boolean {
  const t = step.target
  switch (t.kind) {
    case 'sargam':
      return session.mode === 'sargam' && session.sargamId === t.id
    case 'alankar':
      return session.mode === 'alankar' && session.alankarId === t.id
    case 'exercise':
      return session.mode === 'exercise' && session.exerciseId === t.id
    case 'guided':
      return session.mode === 'guided' && session.guidedType === (t.id as GuidedExerciseType)
    case 'scale':
      return session.mode === 'scale' && session.scaleDirection === t.id
    case 'difficult-notes':
      return session.mode === 'difficult-notes'
    case 'free':
      return session.mode === 'free'
  }
}

export interface CourseRecordResult {
  state: CourseState
  /** steps whose checkpoint was just passed by this session */
  completedNow: CourseStep[]
}

/** Fold a finished practice session into course progress. Pure function —
 *  returns a new state; caller persists it. */
export function recordSessionInCourse(
  state: CourseState,
  session: PracticeSession,
): CourseRecordResult {
  const today = dateStr()
  const steps: Record<string, StepProgress> = { ...state.steps }
  const completedNow: CourseStep[] = []
  const score = sessionScore(session)

  for (const step of COURSE_STEPS) {
    if (!targetMatchesSession(step, session)) continue
    const prev = steps[step.id] ?? emptyStepProgress()
    const streak = nextStreak(prev, today)

    // A streak restart (missed day) also resets the score window — the
    // threshold must be earned fresh. Completed steps keep checkpointPassed.
    const freshWindow =
      streak === 1 && prev.lastDate !== null && prev.lastDate !== today
    const scoreSum = freshWindow ? score : prev.scoreSum + score
    const scoreCount = freshWindow ? 1 : prev.scoreCount + 1

    // Checkpoint: eligible (streak + avg) AND this run was clean.
    // Ongoing steps never checkpoint — they are practiced forever.
    let checkpointPassed = prev.checkpointPassed
    if (!step.ongoing && !checkpointPassed && score >= step.passScore) {
      const avg = scoreSum / scoreCount
      if (streak >= step.requiredDays && avg >= step.passScore) {
        checkpointPassed = true
        completedNow.push(step)
      }
    }

    steps[step.id] = { streak, lastDate: today, scoreSum, scoreCount, checkpointPassed }
  }

  // Warm-up streak: any alankar session counts (alankar is forever practice).
  let warmup = state.warmup
  if (session.mode === 'alankar') {
    warmup = {
      streak: nextStreak(warmup, today),
      lastDate: today,
    }
  }

  return { state: { steps, warmup }, completedNow }
}

/** Where a course target should navigate. */
export function targetPath(target: CourseTarget): string {
  switch (target.kind) {
    case 'sargam':
      return `/practice/sargam/${target.id}`
    case 'alankar':
      return `/practice/alankar/${target.id}`
    case 'exercise':
      return `/learn/exercises/${target.id}`
    case 'guided':
      return '/practice/guided'
    case 'scale':
      return '/scale-trainer'
    case 'difficult-notes':
      return '/practice/difficult-notes'
    case 'free':
      return '/practice/free'
  }
}

/** Extra navigate state needed for guided/scale/difficult targets. */
export function targetNavState(target: CourseTarget): Record<string, unknown> | undefined {
  const from = { from: '/course' }
  switch (target.kind) {
    case 'guided':
      return { ...from, autoStart: true, guidedType: target.id }
    case 'scale':
      return { ...from, autoStart: true, direction: target.id }
    case 'difficult-notes':
      return { ...from, autoStart: true }
    case 'sargam':
    case 'alankar':
    case 'exercise':
    case 'free':
      return from
    default:
      return undefined
  }
}
