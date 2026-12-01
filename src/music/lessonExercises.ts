// ─── Lesson Exercises — playable practice tied to each lesson ────────────────

export type EvaluationMode = 'standard' | 'long-tone' | 'ornament' | 'rhythm' | 'glide' | 'stability' | 'andolan' | 'gamak'

export interface PracticeExercise {
  id: string
  lessonId: string
  title: string
  description: string
  notes: string[]
  successMessage: string
  estimatedMinutes: number
  /** Minimum duration in seconds to hold each note before advancing (for long-tone practice) */
  minHoldDuration?: number
  /** Pitch tolerance in cents (default 35 for most exercises, tighter for komal swars) */
  toleranceCents?: number
  /** Evaluation mode affects how the practice engine evaluates the exercise */
  evaluationMode?: EvaluationMode
  /** For rhythm mode: BPM to use for metronome sync */
  targetBpm?: number
  /** For stability mode: pitch stability threshold (0-100) */
  stabilityThreshold?: number
  /** Polling interval in milliseconds (default 400, faster for ornaments) */
  pollInterval?: number
  /** Number of consecutive matching polls required (default 2, fewer for ornaments) */
  confirmPolls?: number
  /** Maximum duration in seconds for each note (for ornaments that require rapid execution) */
  maxHoldDuration?: number
}

export const LESSON_EXERCISES: PracticeExercise[] = [
  // ── swar-intro ──
  {
    id: 'swar-seven-notes',
    lessonId: 'swar-intro',
    title: 'The Seven Swaras',
    description:
      'Play each shuddha swar in order on your bansuri. Cover the holes for Sa, then open one at a time through Ni. Listen first, then play each note cleanly.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'],
    successMessage: 'Beautiful! You played all seven shuddha swaras — the foundation of every raag.',
    estimatedMinutes: 5,
  },
  {
    id: 'swar-recognition',
    lessonId: 'swar-intro',
    title: 'Swar Recognition',
    description:
      'Jump between swaras out of order — just like identifying notes by ear. Focus on clear finger transitions on your bansuri.',
    notes: ['Sa', 'Pa', 'Ga', 'Re', 'Ni', 'Dha', 'Ma', 'Sa'],
    successMessage: 'Excellent ear and finger coordination!',
    estimatedMinutes: 4,
  },

  // ── saptak ──
  {
    id: 'saptak-madhya',
    lessonId: 'saptak',
    title: 'Madhya Saptak Scale',
    description:
      'Play the complete middle octave (madhya saptak) — your home register on the bansuri. All notes without dots.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'],
    successMessage: 'You navigated the madhya saptak with confidence!',
    estimatedMinutes: 5,
  },
  {
    id: 'saptak-taar-sa',
    lessonId: 'saptak',
    title: 'Reach Taar Sa',
    description:
      'Ascend through madhya saptak and reach the upper Sa (taar saptak) using stronger breath — overblowing, not forcing.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'You reached taar saptak! That overblow takes real breath control.',
    estimatedMinutes: 6,
  },

  // ── shuddha-swar ──
  {
    id: 'shuddha-aaroh',
    lessonId: 'shuddha-swar',
    title: 'Shuddha Aaroh',
    description:
      'Ascend the shuddha saptak (Bilawal thaat). Pay extra attention at Ga→Ma and Ni→Ṡa — those are the narrowest gaps on the bansuri.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'Clean ascending scale! The half-step transitions are the hardest — keep refining them.',
    estimatedMinutes: 6,
  },
  {
    id: 'shuddha-avaroh',
    lessonId: 'shuddha-swar',
    title: 'Shuddha Avaroh',
    description:
      'Descend from taar Sa back to madhya Sa. Descending on bansuri requires controlled breath release — don\'t let notes drop in pitch.',
    notes: ['S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Smooth descent! Avaroh control is essential for alankars and raag phrases.',
    estimatedMinutes: 6,
  },
  {
    id: 'shuddha-half-steps',
    lessonId: 'shuddha-swar',
    title: 'Half-Step Focus',
    description:
      'Drill the two semitone intervals in the shuddha saptak: Ga→Ma and Ni→Sa. These need precise half-hole and breath control.',
    notes: ['Ga', 'Ma', 'Ma', 'Ga', 'Ni', 'S\u0307a', 'S\u0307a', 'Ni'],
    successMessage: 'Those tight intervals are coming together!',
    estimatedMinutes: 5,
  },

  // ── komal-swar ──
  {
    id: 'komal-re-drill',
    lessonId: 'komal-swar',
    title: 'Komal Re — Half-Hole',
    description:
      'Alternate between Sa, komal Re (half-hole), and shuddha Re. Find the sweet spot where komal Re speaks clearly without wobbling.',
    notes: ['Sa', 'Re(k)', 'Re', 'Re(k)', 'Sa'],
    successMessage: 'Komal Re is taking shape! That half-hole technique gets easier with daily practice.',
    estimatedMinutes: 6,
    toleranceCents: 25,
    evaluationMode: 'stability',
    stabilityThreshold: 70,
  },
  {
    id: 'komal-ga-drill',
    lessonId: 'komal-swar',
    title: 'Komal Ga — Half-Hole',
    description:
      'Practice the komal Ga using partial finger coverage. Compare it to shuddha Ga — feel the softer, darker color of the komal form.',
    notes: ['Re', 'Ga(k)', 'Ga', 'Ga(k)', 'Re'],
    successMessage: 'Komal Ga has a distinct mood — you can hear the difference now.',
    estimatedMinutes: 6,
    toleranceCents: 25,
    evaluationMode: 'stability',
    stabilityThreshold: 70,
  },
  {
    id: 'komal-dha-drill',
    lessonId: 'komal-swar',
    title: 'Komal Dha — Half-Hole',
    description:
      'Practice komal Dha using partial finger coverage. This note appears in Bhairavi, Asavari, and Darbari — precise half-hole control is essential.',
    notes: ['Pa', 'Dha(k)', 'Dha', 'Dha(k)', 'Pa'],
    successMessage: 'Komal Dha is one of the most challenging komal notes — you\'re building real control.',
    estimatedMinutes: 6,
    toleranceCents: 25,
    evaluationMode: 'stability',
    stabilityThreshold: 70,
  },
  {
    id: 'komal-ni-drill',
    lessonId: 'komal-swar',
    title: 'Komal Ni — Half-Hole',
    description:
      'Practice komal Ni using partial finger coverage. This delicate note appears in Khamaj, Kafi, and Asavari — steady embouchure is key.',
    notes: ['Dha', 'Ni(k)', 'Ni', 'Ni(k)', 'Dha'],
    successMessage: 'Komal Ni requires subtle finger pressure — you\'re developing the sensitivity needed.',
    estimatedMinutes: 6,
    toleranceCents: 25,
    evaluationMode: 'stability',
    stabilityThreshold: 70,
  },
  {
    id: 'komal-bhairavi-snippet',
    lessonId: 'komal-swar',
    title: 'Bhairavi Thaat Snippet',
    description:
      'Play a short Bhairavi thaat phrase with all four komal swaras. Use half-hole technique for re, ga, dha, and ni.',
    notes: ['Sa', 'Re(k)', 'Ga(k)', 'Ma', 'Pa', 'Dha(k)', 'Ni(k)', 'S\u0307a'],
    successMessage: 'That Bhairavi color is unmistakable — deep and devotional.',
    estimatedMinutes: 8,
    toleranceCents: 30,
  },
  {
    id: 'komal-isolated-re',
    lessonId: 'komal-swar',
    title: 'Komal Re — Long Tone Calibration',
    description:
      'Hold komal Re for the target hold shown above to calibrate your half-hole technique. Focus on unwavering pitch and steady breath.',
    notes: ['Re(k)'],
    successMessage: 'Your komal Re half-hole is stabilizing — this foundation is crucial.',
    estimatedMinutes: 5,
    minHoldDuration: 8,
    toleranceCents: 25,
    evaluationMode: 'long-tone',
  },
  {
    id: 'komal-isolated-ga',
    lessonId: 'komal-swar',
    title: 'Komal Ga — Long Tone Calibration',
    description:
      'Hold komal Ga for the target hold shown above to calibrate your half-hole technique. The finger must be placed precisely and consistently.',
    notes: ['Ga(k)'],
    successMessage: 'Komal Ga stability is improving — keep working on that subtle finger placement.',
    estimatedMinutes: 5,
    minHoldDuration: 8,
    toleranceCents: 25,
    evaluationMode: 'long-tone',
  },
  {
    id: 'komal-isolated-dha',
    lessonId: 'komal-swar',
    title: 'Komal Dha — Long Tone Calibration',
    description:
      'Hold komal Dha for the target hold shown above. This is often the most difficult komal note due to finger positioning.',
    notes: ['Dha(k)'],
    successMessage: 'Komal Dha long tones are challenging — you\'re building serious technique.',
    estimatedMinutes: 5,
    minHoldDuration: 8,
    toleranceCents: 25,
    evaluationMode: 'long-tone',
  },
  {
    id: 'komal-isolated-ni',
    lessonId: 'komal-swar',
    title: 'Komal Ni — Long Tone Calibration',
    description:
      'Hold komal Ni for the target hold shown above. The upper-register komal requires both finger control and breath support.',
    notes: ['Ni(k)'],
    successMessage: 'Komal Ni long tones demand finesse — your control is developing.',
    estimatedMinutes: 5,
    minHoldDuration: 8,
    toleranceCents: 25,
    evaluationMode: 'long-tone',
  },
  {
    id: 'komal-comparison-re',
    lessonId: 'komal-swar',
    title: 'Komal vs Shuddha Re Comparison',
    description:
      'Alternate between komal Re and shuddha Re to hear and feel the microtonal difference. Develop muscle memory for both positions.',
    notes: ['Re(k)', 'Re', 'Re(k)', 'Re', 'Re(k)', 'Re', 'Sa'],
    successMessage: 'You can now distinguish between komal and shuddha Re — a critical skill.',
    estimatedMinutes: 6,
    toleranceCents: 25,
  },
  {
    id: 'komal-comparison-ga',
    lessonId: 'komal-swar',
    title: 'Komal vs Shuddha Ga Comparison',
    description:
      'Alternate between komal Ga and shuddha Ga. The semitone difference creates entirely different moods in raags.',
    notes: ['Ga(k)', 'Ga', 'Ga(k)', 'Ga', 'Ga(k)', 'Ga', 'Re'],
    successMessage: 'The komal/shuddha Ga distinction is becoming instinctive.',
    estimatedMinutes: 6,
    toleranceCents: 25,
  },
  {
    id: 'komal-interval-sa',
    lessonId: 'komal-swar',
    title: 'Sa to Komal Swars Intervals',
    description:
      'Jump from Sa to each komal note directly. This tests your ability to land precisely on half-hole positions from distance.',
    notes: ['Sa', 'Re(k)', 'Sa', 'Ga(k)', 'Sa', 'Dha(k)', 'Sa', 'Ni(k)', 'Sa'],
    successMessage: 'Direct jumps to komal notes require quick, precise finger adjustments.',
    estimatedMinutes: 7,
    toleranceCents: 30,
  },
  {
    id: 'komal-interval-pa',
    lessonId: 'komal-swar',
    title: 'Pa to Komal Swars Intervals',
    description:
      'Jump from Pa to each komal note. These intervals appear constantly in raag phrases — master them for fluid playing.',
    notes: ['Pa', 'Re(k)', 'Pa', 'Ga(k)', 'Pa', 'Dha(k)', 'Pa', 'Ni(k)', 'Pa'],
    successMessage: 'Pa-to-komal intervals are foundational — excellent work.',
    estimatedMinutes: 7,
    toleranceCents: 30,
  },

  // ── teevra-swar ──
  {
    id: 'teevra-ma-drill',
    lessonId: 'teevra-swar',
    title: 'Shuddha Ma ↔ Teevra Ma',
    description:
      'Alternate between shuddha Ma and teevra Ma using cross-fingering. This is the heart of Raag Yaman.',
    notes: ['Ma', 'Ma(t)', 'Pa', 'Ma(t)', 'Ma', 'Ga'],
    successMessage: 'Teevra Ma shines! That bright, yearning quality defines Kalyan thaat.',
    estimatedMinutes: 7,
  },
  {
    id: 'teevra-yaman-phrase',
    lessonId: 'teevra-swar',
    title: 'Yaman Opening Phrase',
    description:
      'Practice the classic Yaman ascent: Ni Re Ga Ma(t) Pa. Teevra Ma is the note that lifts the whole phrase.',
    notes: ['Ni', 'Re', 'Ga', 'Ma(t)', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'That Yaman glow — you captured the essence of Kalyan thaat!',
    estimatedMinutes: 8,
  },

  // ── thaat-system ──
  {
    id: 'thaat-bilawal',
    lessonId: 'thaat-system',
    title: 'Bilawal Thaat',
    description: 'All shuddha swaras — the reference thaat. Play the full ascending and descending Bilawal scale on your bansuri.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Bilawal thaat mastered — every note pure and shuddha.',
    estimatedMinutes: 7,
  },
  {
    id: 'thaat-kalyan',
    lessonId: 'thaat-system',
    title: 'Kalyan Thaat',
    description: 'Kalyan thaat uses teevra Ma with all other swaras shuddha. This is the scale of Raag Yaman.',
    notes: ['Sa', 'Re', 'Ga', 'Ma(t)', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'Kalyan thaat — luminous and romantic!',
    estimatedMinutes: 7,
  },
  {
    id: 'thaat-bhairavi',
    lessonId: 'thaat-system',
    title: 'Bhairavi Thaat',
    description: 'All four komal swaras (re, ga, dha, ni) with shuddha Sa, Ma, and Pa. The most emotionally rich thaat.',
    notes: ['Sa', 'Re(k)', 'Ga(k)', 'Ma', 'Pa', 'Dha(k)', 'Ni(k)', 'S\u0307a'],
    successMessage: 'Bhairavi thaat — deep devotion in every note.',
    estimatedMinutes: 8,
  },
  {
    id: 'thaat-khamaj',
    lessonId: 'thaat-system',
    title: 'Khamaj Thaat',
    description: 'Khamaj thaat uses only komal Ni, all other swaras are shuddha. Light and playful in character — home of Raag Khamaj and Raag Des.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Khamaj thaat — notice how that single komal Ni lends the scale its romantic lightness.',
    estimatedMinutes: 7,
  },
  {
    id: 'thaat-bhairav',
    lessonId: 'thaat-system',
    title: 'Bhairav Thaat',
    description: 'Bhairav thaat uses komal Re and komal Dha with all other swaras shuddha. Its solemn, majestic color is associated with early morning.',
    notes: ['Sa', 'Re(k)', 'Ga', 'Ma', 'Pa', 'Dha(k)', 'Ni', 'S\u0307a', 'Ni', 'Dha(k)', 'Pa', 'Ma', 'Ga', 'Re(k)', 'Sa'],
    successMessage: 'Bhairav thaat — grave and majestic, like the breaking of dawn.',
    estimatedMinutes: 8,
  },
  {
    id: 'thaat-poorvi',
    lessonId: 'thaat-system',
    title: 'Poorvi Thaat',
    description: 'Poorvi thaat combines komal Re, teevra Ma, and komal Dha. This unusual blend gives it a serious, introspective evening quality.',
    notes: ['Sa', 'Re(k)', 'Ga', 'Ma(t)', 'Pa', 'Dha(k)', 'Ni', 'S\u0307a'],
    successMessage: 'Poorvi thaat — the teevra Ma and twin komal notes create a deeply contemplative sound.',
    estimatedMinutes: 8,
  },
  {
    id: 'thaat-marwa',
    lessonId: 'thaat-system',
    title: 'Marwa Thaat',
    description: 'Marwa thaat uses komal Re and teevra Ma with all other swaras shuddha. Its restless, urgent mood is heightened by the avoidance of Pa in its primary raag.',
    notes: ['Sa', 'Re(k)', 'Ga', 'Ma(t)', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'Marwa thaat — intense and yearning, especially at sunset.',
    estimatedMinutes: 7,
  },
  {
    id: 'thaat-kafi',
    lessonId: 'thaat-system',
    title: 'Kafi Thaat',
    description: 'Kafi thaat uses komal Ga and komal Ni with all other swaras shuddha. It has a romantic, devotional quality heard in folk and semi-classical music.',
    notes: ['Sa', 'Re', 'Ga(k)', 'Ma', 'Pa', 'Dha', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha', 'Pa', 'Ma', 'Ga(k)', 'Re', 'Sa'],
    successMessage: 'Kafi thaat — the komal Ga and Ni pair gives it that wistful, folk-like sweetness.',
    estimatedMinutes: 7,
  },
  {
    id: 'thaat-asavari',
    lessonId: 'thaat-system',
    title: 'Asavari Thaat',
    description: 'Asavari thaat uses komal Ga, komal Dha, and komal Ni. Its three komal swaras create a mood of pathos and deep contemplation — home of the grand Raag Darbari.',
    notes: ['Sa', 'Re', 'Ga(k)', 'Ma', 'Pa', 'Dha(k)', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha(k)', 'Pa', 'Ma', 'Ga(k)', 'Re', 'Sa'],
    successMessage: 'Asavari thaat — three komal swaras weaving a carpet of dignified sorrow.',
    estimatedMinutes: 8,
  },
  {
    id: 'thaat-todi',
    lessonId: 'thaat-system',
    title: 'Todi Thaat',
    description: 'Todi thaat is one of the most complex: komal Re, komal Ga, teevra Ma, and komal Dha together. Its intense longing and intricacy make it the pinnacle of advanced study.',
    notes: ['Sa', 'Re(k)', 'Ga(k)', 'Ma(t)', 'Pa', 'Dha(k)', 'Ni', 'S\u0307a'],
    successMessage: 'Todi thaat — four altered swaras, one extraordinary sound. This is advanced territory!',
    estimatedMinutes: 9,
  },

  // ── aaroh-avaroh ──
  {
    id: 'aaroh-sampurna',
    lessonId: 'aaroh-avaroh',
    title: 'Sampurna Aaroh-Avaroh',
    description: 'Complete seven-note ascending and descending — the simplest aaroh-avaroh pattern used in Raag Bilawal.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Sampurna movement flows naturally now.',
    estimatedMinutes: 6,
  },
  {
    id: 'aaroh-bhupali',
    lessonId: 'aaroh-avaroh',
    title: 'Raag Bhupali (Pentatonic)',
    description: 'Bhupali skips Ma and Ni entirely — an audav (five-note) raag. Feel how the missing notes create an open, serene space.',
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'S\u0307a', 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    successMessage: 'Bhupali\'s pentatonic serenity — beautiful!',
    estimatedMinutes: 7,
  },
  {
    id: 'aaroh-yaman',
    lessonId: 'aaroh-avaroh',
    title: 'Raag Yaman Aaroh',
    description: 'Yaman\'s distinctive ascending pattern with teevra Ma. Notice how it avoids landing on Sa at the start.',
    notes: ['Ni', 'Re', 'Ga', 'Ma(t)', 'Pa', 'Dha', 'Ni', 'S\u0307a'],
    successMessage: 'Yaman\'s ascending arc — instantly recognizable!',
    estimatedMinutes: 7,
  },

  // ── vadi-samvadi ──
  {
    id: 'vadi-yaman-ga',
    lessonId: 'vadi-samvadi',
    title: 'Yaman — Emphasize Ga (Vadi)',
    description: 'In Raag Yaman, Ga is the vadi (king note). Play phrases that return to and sustain Ga.',
    notes: ['Ni', 'Re', 'Ga', 'Pa', 'Ga', 'Re', 'Ga', 'Ma(t)', 'Ga'],
    successMessage: 'Ga feels like home in this phrase — that\'s the vadi at work.',
    estimatedMinutes: 6,
  },
  {
    id: 'vadi-bhupali',
    lessonId: 'vadi-samvadi',
    title: 'Bhupali — Ga & Dha Pair',
    description: 'Bhupali\'s vadi is Ga and samvadi is Dha (a fourth apart). Practice the signature descent Ga Re Sa and ascent to Dha.',
    notes: ['Ga', 'Re', 'Sa', 'Re', 'Ga', 'Pa', 'Dha', 'Pa', 'Ga'],
    successMessage: 'The Ga-Dha conversation defines Bhupali\'s peaceful character.',
    estimatedMinutes: 6,
  },

  // ── taal-intro ──
  {
    id: 'taal-sam-pulse',
    lessonId: 'taal-intro',
    title: 'Sam Pulse — Teentaal',
    description:
      'Hold Sa on beats 1, 5, and 13 of Teentaal (16 beats). Internalize the sam — the arrival point of the cycle. Tap your foot on each Sa.',
    notes: ['Sa', 'Sa', 'Sa', 'Sa'],
    successMessage: 'You felt the sam! Rhythm starts with internalizing this pulse.',
    estimatedMinutes: 5,
    evaluationMode: 'rhythm',
    targetBpm: 60,
  },
  {
    id: 'taal-sargam-cycle',
    lessonId: 'taal-intro',
    title: 'Sargam in Teentaal',
    description:
      'Play one swar per beat through a full Teentaal cycle (16 notes). This connects your sargam to rhythmic time.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa', 'Sa'],
    successMessage: 'Sargam locked to rhythm — a crucial skill for performance.',
    estimatedMinutes: 7,
    evaluationMode: 'rhythm',
    targetBpm: 60,
  },

  // ── laya-tempo ──
  {
    id: 'laya-long-tones',
    lessonId: 'laya-tempo',
    title: 'Vilambit Long Tones',
    description:
      'Hold each note for several seconds at vilambit (slow) laya. Focus on steady breath and unwavering pitch — not speed.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni'],
    successMessage: 'Steady long tones build the breath foundation for everything else.',
    estimatedMinutes: 6,
    minHoldDuration: 8,
    evaluationMode: 'long-tone',
  },
  {
    id: 'laya-speed-ladder',
    lessonId: 'laya-tempo',
    title: 'Speed Ladder',
    description:
      'Play Sa Re Ga Ma Pa at a comfortable madhya laya. Repeat faster each round — but only as fast as you can stay clean.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Speed with clarity — that\'s the goal of laya practice.',
    estimatedMinutes: 5,
  },

  // ── alankar-theory ──
  {
    id: 'alankar-ascending-3',
    lessonId: 'alankar-theory',
    title: '3-Note Ascending Alankar',
    description: 'Classic ascending alankar: Sa Re Ga, Re Ga Ma, Ga Ma Pa… Each group shifts up one swar.',
    notes: ['Sa', 'Re', 'Ga', 'Re', 'Ga', 'Ma', 'Ga', 'Ma', 'Pa', 'Ma', 'Pa', 'Dha', 'Pa', 'Dha', 'Ni'],
    successMessage: 'Ascending alankars build finger fluency for upward phrases.',
    estimatedMinutes: 7,
  },
  {
    id: 'alankar-zigzag',
    lessonId: 'alankar-theory',
    title: 'Zigzag Alankar',
    description: 'Mixed alankar with direction changes: Sa Re Ga Re, Re Ga Ma Ga. These appear constantly in raag performance.',
    notes: ['Sa', 'Re', 'Ga', 'Re', 'Re', 'Ga', 'Ma', 'Ga', 'Ga', 'Ma', 'Pa', 'Ma'],
    successMessage: 'Smooth direction changes — the mark of a musical alankar.',
    estimatedMinutes: 7,
  },

  // ── raag-basics ──
  {
    id: 'raag-yaman-pakad',
    lessonId: 'raag-basics',
    title: 'Yaman Pakad',
    description: 'The signature catch phrase (pakad) of Raag Yaman: Ni Re Ga, Re Ga Ma(t) Pa. This instantly identifies the raag.',
    notes: ['Ni', 'Re', 'Ga', 'Re', 'Ga', 'Ma(t)', 'Pa'],
    successMessage: 'That\'s Yaman! The pakad is the raag\'s fingerprint.',
    estimatedMinutes: 7,
  },
  {
    id: 'raag-bhupali-aaroh',
    lessonId: 'raag-basics',
    title: 'Bhupali Aaroh-Avaroh',
    description: 'Full pentatonic movement of beginner-friendly Raag Bhupali — serene and devotional.',
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'S\u0307a', 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    successMessage: 'Bhupali\'s peaceful arc — a perfect beginner raag.',
    estimatedMinutes: 7,
  },

  // ── meend-gamak ──
  {
    id: 'meend-adjacent',
    lessonId: 'meend-gamak',
    title: 'Meend — Adjacent Notes',
    description:
      'Practice slow glides between adjacent swaras on your bansuri. Use finger slides to smoothly connect notes without tonguing or jumping.',
    notes: ['Sa~', 'Re~', 'Ga~', 'Ma~', 'Pa~', 'Dha~', 'Ni~'],
    successMessage: 'Adjacent meends are the building blocks of bansuri expression.',
    estimatedMinutes: 7,
    evaluationMode: 'glide',
    minHoldDuration: 0.5,
    pollInterval: 150,
    confirmPolls: 2,
  },
  {
    id: 'meend-kan-swar',
    lessonId: 'meend-gamak',
    title: 'Kan Swar — Grace Notes',
    description:
      'Quick touch of Re before Ga (Re-Ga), and Ga before Ma (Ga-Ma). Kan should feel like a flicker, not a separate note.',
    notes: ['(Re)', 'Ga', '(Ga)', 'Ma', '(Re)', 'Ga', '(Ga)', 'Ma', '(Ma)', 'Pa'],
    successMessage: 'Grace notes add sparkle — keep them light and fleeting.',
    estimatedMinutes: 6,
    evaluationMode: 'ornament',
    minHoldDuration: 0.1,
    maxHoldDuration: 0.25,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'khatka-basic',
    lessonId: 'meend-gamak',
    title: 'Khatka — Rapid Turn',
    description:
      'Practice a basic khatka around Sa: Re-Sa-Ni-Sa. The turn should be crisp, rhythmic, and energetic.',
    notes: ['Re-', 'Sa-', 'Ni-', 'Sa-'],
    successMessage: 'Khatka requires crisp finger work — your turns are getting sharper.',
    estimatedMinutes: 5,
    evaluationMode: 'ornament',
    minHoldDuration: 0.1,
    maxHoldDuration: 0.3,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'khatka-pa',
    lessonId: 'meend-gamak',
    title: 'Khatka around Pa',
    description:
      'Khatka centered on Pa: Dha-Pa-Ma-Pa. Practice this rapid turn which appears in many raag phrases.',
    notes: ['Dha-', 'Pa-', 'Ma-', 'Pa-'],
    successMessage: 'Pa-centered khatkas add rhythmic excitement to phrases.',
    estimatedMinutes: 5,
    evaluationMode: 'ornament',
    minHoldDuration: 0.1,
    maxHoldDuration: 0.3,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'murki-basic',
    lessonId: 'meend-gamak',
    title: 'Murki — Delicate Swirl',
    description:
      'Practice a delicate murki: Ga-Ma-Ga-RE-Ga. Murki should feel light and decorative, not forceful.',
    notes: ['Ga≈', 'Ma≈', 'Ga≈', 'Re≈', 'Ga≈'],
    successMessage: 'Murki adds a delicate sparkle — keep it light and flowing.',
    estimatedMinutes: 5,
    evaluationMode: 'ornament',
    minHoldDuration: 0.08,
    maxHoldDuration: 0.2,
    pollInterval: 80,
    confirmPolls: 1,
  },
  {
    id: 'gamak-basic',
    lessonId: 'meend-gamak',
    title: 'Gamak — Heavy Oscillation',
    description:
      'Practice heavy oscillation between Sa and RE. Gamak requires strong diaphragmic pulse and rhythmic finger movement.',
    notes: ['Sa≋', 'Re≋', 'Sa≋', 'Re≋', 'Sa≋', 'Re≋', 'Sa≋'],
    successMessage: 'Gamak develops breath power and rhythmic control.',
    estimatedMinutes: 6,
    evaluationMode: 'gamak',
    minHoldDuration: 0.3,
    maxHoldDuration: 0.6,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'andolan-ga',
    lessonId: 'meend-gamak',
    title: 'Andolan on Komal Ga',
    description:
      'Practice slow, sweeping microtonal oscillation around komal Ga — the signature movement of Raag Darbari and Todi.',
    notes: ['Ga(k)∿'],
    successMessage: 'Andolan requires subtle control — you\'re developing the delicate touch needed.',
    estimatedMinutes: 7,
    evaluationMode: 'andolan',
    minHoldDuration: 6,
    toleranceCents: 25,
  },
  {
    id: 'andolan-dha',
    lessonId: 'meend-gamak',
    title: 'Andolan on Komal Dha',
    description:
      'Practice slow oscillation around komal Dha, another key andolan note in Darbari. Move within a narrow pitch band.',
    notes: ['Dha(k)∿'],
    successMessage: 'Komal Dha andolan is challenging — your control is impressive.',
    estimatedMinutes: 7,
    evaluationMode: 'andolan',
    minHoldDuration: 6,
    toleranceCents: 25,
  },

  // ── breath-tone ──
  {
    id: 'breath-long-tones',
    lessonId: 'breath-tone',
    title: 'Long Tone Scale',
    description:
      'The single best tone exercise: hold each swar as long as possible with steady, even sound. Covers your full playable range — lower Pa to higher Pa. Aim for the per-note hold target shown above.',
    notes: ['P\u0323a', 'D\u0323ha', 'N\u0323i', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'R\u0307e', 'G\u0307a', 'M\u0307a', 'P\u0307a'],
    successMessage: 'Your breath and embouchure are strengthening with every long tone.',
    estimatedMinutes: 8,
    minHoldDuration: 8,
    evaluationMode: 'long-tone',
  },
  {
    id: 'breath-octave-jump',
    lessonId: 'breath-tone',
    title: 'Register Transition',
    description:
      'Jump between madhya Sa and taar Sa. The shift is about breath speed, not force — like cooling soup vs. blowing out a candle.',
    notes: ['Sa', 'S\u0307a', 'Sa', 'S\u0307a', 'Re', 'R\u0307e', 'Ga', 'G\u0307a'],
    successMessage: 'Clean octave jumps — your overblowing technique is developing!',
    estimatedMinutes: 6,
  },

  // ── daily-routine ──
  {
    id: 'routine-warmup',
    lessonId: 'daily-routine',
    title: 'Daily Warm-Up',
    description: 'Start every riyaz session with this warm-up: full playable range — lower Pa up to higher Pa and back — focusing on tone not speed.',
    notes: ['P\u0323a', 'D\u0323ha', 'N\u0323i', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'R\u0307e', 'G\u0307a', 'M\u0307a', 'P\u0307a', 'M\u0307a', 'G\u0307a', 'R\u0307e', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa', 'N\u0323i', 'D\u0323ha', 'P\u0323a'],
    successMessage: 'Warm-up complete — you\'re ready for deeper practice.',
    estimatedMinutes: 5,
  },
  {
    id: 'routine-full-cycle',
    lessonId: 'daily-routine',
    title: 'Full Practice Cycle',
    description: 'A condensed daily routine: full-range warm-up, alankar snippet, and cool-down descent from higher Pa back to lower Pa.',
    notes: ['P\u0323a', 'D\u0323ha', 'N\u0323i', 'Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'R\u0307e', 'G\u0307a', 'M\u0307a', 'P\u0307a', 'Ga', 'Ma', 'Ga', 'Pa', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa', 'N\u0323i', 'D\u0323ha', 'P\u0323a'],
    successMessage: 'Full cycle done — consistent riyaz compounds over weeks.',
    estimatedMinutes: 8,
  },
  {
    id: 'routine-alankar-mix',
    lessonId: 'daily-routine',
    title: 'Alankar Mix — Daily Warm-Up',
    description:
      'The classic riyaz opener: climb from lower Pa through the palta figure to higher Pa, then resolve home. Do this slowly every day before anything else.',
    notes: ['P\u0323a', 'D\u0323ha', 'N\u0323i', 'Sa', 'Re', 'Sa', 'Re', 'Ga', 'Re', 'Ga', 'Ma', 'Ga', 'Ma', 'Pa', 'Dha', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'R\u0307e', 'G\u0307a', 'M\u0307a', 'P\u0307a', 'M\u0307a', 'G\u0307a', 'R\u0307e', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Textbook warm-up — this is what every bansuri class starts with.',
    estimatedMinutes: 8,
  },

  // ── raag-basics (expanded — the exercises every offline class actually gives) ──
  {
    id: 'raag-yaman-aaroh-avaroh',
    lessonId: 'raag-basics',
    title: 'Yaman — Full Aaroh-Avaroh',
    description:
      'Complete Yaman movement: Ni Re Ga, Re Ga Ma(t) Pa, Dha Ni Ṡa and back. The teevra Ma is what makes it Yaman — never play shuddha Ma here.',
    notes: ['Ni', 'Re', 'Ga', 'Re', 'Ga', 'Ma(t)', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma(t)', 'Ga', 'Re', 'Sa'],
    successMessage: 'That is Yaman — the teevra Ma gives it its unmistakable glow.',
    estimatedMinutes: 9,
  },
  {
    id: 'raag-yaman-ga-vadi',
    lessonId: 'raag-basics',
    title: 'Yaman — Ga Vadi Phrases',
    description:
      'Ga is Yaman\'s vadi (king note). These phrases keep returning to Ga — the way a real bandish would.',
    notes: ['Ga', 'Re', 'Ni', 'Ga', 'Ma(t)', 'Pa', 'Ga', 'Re', 'Ni', 'Ga', 'Ma(t)', 'Ga', 'Re', 'Sa'],
    successMessage: 'Ga as home base — you are thinking like a riyazi now.',
    estimatedMinutes: 8,
  },
  {
    id: 'raag-bhupali-vadi',
    lessonId: 'raag-basics',
    title: 'Bhupali — Ga-Dha Conversation',
    description:
      'Bhupali\'s vadi is Ga and samvadi is Dha. Practice the call-and-answer between them — the soul of this pentatonic raag.',
    notes: ['Ga', 'Pa', 'Dha', 'Pa', 'Ga', 'Re', 'Sa', 'Re', 'Ga', 'Pa', 'Dha', 'S\u0307a'],
    successMessage: 'The Ga–Dha dialogue is what gives Bhupali its calm, devotional color.',
    estimatedMinutes: 7,
  },
  {
    id: 'raag-bhairav',
    lessonId: 'raag-basics',
    title: 'Bhairav — Morning Raag',
    description:
      'Bhairav thaat raag: komal Re and komal Dha, everything else shuddha. Deep, solemn, and the first raag of the day in tradition.',
    notes: ['Sa', 'Re(k)', 'Ga', 'Ma', 'Pa', 'Dha(k)', 'Ni', 'S\u0307a', 'Ni', 'Dha(k)', 'Pa', 'Ma', 'Ga', 'Re(k)', 'Sa'],
    successMessage: 'Bhairav\'s gravity — those two komal notes carry the whole mood.',
    estimatedMinutes: 9,
    toleranceCents: 30,
  },
  {
    id: 'raag-kafi',
    lessonId: 'raag-basics',
    title: 'Kafi — Komal Ga & Ni',
    description:
      'Kafi uses komal Ga and komal Ni. It is the raag of countless bhajans and light classical pieces — gentle and devotional.',
    notes: ['Sa', 'Re', 'Ga(k)', 'Ma', 'Pa', 'Dha', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha', 'Pa', 'Ma', 'Ga(k)', 'Re', 'Sa'],
    successMessage: 'Kafi\'s sweet, folk-tinged sound — two komal notes doing all the work.',
    estimatedMinutes: 9,
    toleranceCents: 30,
  },
  {
    id: 'raag-asavari',
    lessonId: 'raag-basics',
    title: 'Asavari — Darbari Family',
    description:
      'Asavari thaat: komal Ga, komal Dha, komal Ni. The raag of Raag Darbari — slow, weighty, and deeply emotional.',
    notes: ['Sa', 'Re', 'Ga(k)', 'Ma', 'Pa', 'Dha(k)', 'Ni(k)', 'S\u0307a'],
    successMessage: 'Three komal swaras — Asavari is where serious riyaz begins.',
    estimatedMinutes: 9,
    toleranceCents: 30,
    minHoldDuration: 1.2,
  },
  {
    id: 'raag-todi',
    lessonId: 'raag-basics',
    title: 'Todi — The Intense One',
    description:
      'Todi combines komal Re, komal Ga, teevra Ma, and komal Dha — the most altered thaat. Play slowly; every note is deliberate.',
    notes: ['Sa', 'Re(k)', 'Ga(k)', 'Ma(t)', 'Pa', 'Dha(k)', 'Ni', 'S\u0307a'],
    successMessage: 'Four altered swaras — Todi rewards patience like no other raag.',
    estimatedMinutes: 10,
    toleranceCents: 30,
    minHoldDuration: 1.2,
  },
  {
    id: 'raag-kirwani',
    lessonId: 'raag-basics',
    title: 'Kirwani — Komal Upper Register',
    description:
      'Kirwani: komal Re, Ga, Dha and Ni — but the komal Ni in the upper register is its signature. Listen for the darker upper Pa–Ni zone.',
    notes: ['Sa', 'Re(k)', 'Ga(k)', 'Ma', 'Pa', 'Dha(k)', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha(k)', 'Pa'],
    successMessage: 'That komal Ni up top is the heart of Kirwani.',
    estimatedMinutes: 9,
    toleranceCents: 30,
  },
  {
    id: 'raag-malkauns',
    lessonId: 'raag-basics',
    title: 'Malkauns — Pentatonic Serenity',
    description:
      'Malkauns is a pentatonic (audav) raag — no Re or Ga in its main form. The missing notes create vast, meditative space.',
    notes: ['Sa', 'Ni', 'Dha', 'Pa', 'Ma', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Dha', 'Ni', 'Sa'],
    successMessage: 'Malkauns — like raga Malhar, it evokes the clouds. Spacious and calm.',
    estimatedMinutes: 8,
  },
  {
    id: 'raag-bhimpalasi',
    lessonId: 'raag-basics',
    title: 'Bhimpalasi — Light Pentatonic',
    description:
      'Bhimpalasi is another five-note raag (no Ma or Ni): Sa Re Ga Pa Dha. Light, romantic, and a favorite in semi-classical music.',
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'S\u0307a', 'Dha', 'Pa', 'Ga', 'Re', 'Sa'],
    successMessage: 'Bhimpalasi — simple notes, endless sweetness.',
    estimatedMinutes: 7,
  },
  {
    id: 'raag-des',
    lessonId: 'raag-basics',
    title: 'Des — The Monsoon Raag',
    description:
      'Raag Des (Khamaj family): komal Ni, everything else shuddha. Traditionally sung at the arrival of the rains.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni(k)', 'S\u0307a', 'Ni(k)', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Des — you can almost hear the first monsoon rain in that komal Ni.',
    estimatedMinutes: 8,
    toleranceCents: 30,
  },

  // ── meend-gamak (expanded ornamentation drills) ──
  {
    id: 'meend-skip-notes',
    lessonId: 'meend-gamak',
    title: 'Meend — Skipping Intervals',
    description:
      'Glide across third and fourth intervals: Sa–Ga, Ga–Pa, Pa–Dha, Dha–Ni. Bigger slides need steadier breath and slower finger moves.',
    notes: ['Sa~', 'Ga~', 'Pa~', 'Dha~', 'Ni~', 'Dha~', 'Pa~', 'Ga~', 'Sa~'],
    successMessage: 'Longer meends — keep the air stream completely even.',
    estimatedMinutes: 7,
    evaluationMode: 'glide',
    minHoldDuration: 0.6,
    pollInterval: 150,
    confirmPolls: 2,
  },
  {
    id: 'meend-slow-breath',
    lessonId: 'meend-gamak',
    title: 'Slow Meend — Breath Control',
    description:
      'Extremely slow glides between Sa–Re–Ga–Ma. Hold each transition for over a second — this builds the breath stamina every ornament needs.',
    notes: ['Sa~', 'Re~', 'Ga~', 'Ma~', 'Ga~', 'Re~', 'Sa~'],
    successMessage: 'Slow, connected, unbroken — the breath is learning to carry the phrase.',
    estimatedMinutes: 8,
    evaluationMode: 'glide',
    minHoldDuration: 1.2,
    pollInterval: 150,
    confirmPolls: 2,
  },
  {
    id: 'khatka-ga',
    lessonId: 'meend-gamak',
    title: 'Khatka around Ga',
    description:
      'Khatka centered on Ga: Re-Ga-Sa-Ga. Same crisp turn as the Sa khatka, now in the middle of the octave.',
    notes: ['Re-', 'Ga-', 'Re-', 'Sa-', 'Re-', 'Ga-', 'Re-'],
    successMessage: 'Ga-centered khatka — the turn stays crisp away from Sa.',
    estimatedMinutes: 5,
    evaluationMode: 'ornament',
    minHoldDuration: 0.1,
    maxHoldDuration: 0.3,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'murki-pa',
    lessonId: 'meend-gamak',
    title: 'Murki around Pa',
    description:
      'Murki centered on Pa: Ma-Pa-Ma-Dha-Ma. Upper-register murkis need light fingers — don\'t press hard.',
    notes: ['Ma≈', 'Pa≈', 'Ma≈', 'Dha≈', 'Ma≈', 'Pa≈', 'Ma≈'],
    successMessage: 'Pa murki — delicate and quick, like a small shake of the hand.',
    estimatedMinutes: 5,
    evaluationMode: 'ornament',
    minHoldDuration: 0.08,
    maxHoldDuration: 0.2,
    pollInterval: 80,
    confirmPolls: 1,
  },
  {
    id: 'gamak-ma-pa',
    lessonId: 'meend-gamak',
    title: 'Gamak — Ma–Pa Oscillation',
    description:
      'Heavy gamak between Ma and Pa — common in teevra-Ma raags like Yaman. Strong diaphragmic pulse, steady fingers.',
    notes: ['Ma≋', 'Pa≋', 'Ma≋', 'Pa≋', 'Ma≋', 'Pa≋', 'Ma≋'],
    successMessage: 'Ma–Pa gamak — powerful oscillation without losing the center pitch.',
    estimatedMinutes: 6,
    evaluationMode: 'gamak',
    minHoldDuration: 0.3,
    maxHoldDuration: 0.6,
    pollInterval: 100,
    confirmPolls: 1,
  },
  {
    id: 'ornament-taan',
    lessonId: 'meend-gamak',
    title: 'Taan — Fast Note Run',
    description:
      'A basic taan: rapid Sa Re Ga Ma Pa and back. Speed comes last — first make every note speak clearly at medium speed.',
    notes: ['Sa»', 'Re»', 'Ga»', 'Ma»', 'Pa»', 'Ma»', 'Ga»', 'Re»', 'Sa»'],
    successMessage: 'Taan is speed + clarity — you are building the finger independence for fast taans.',
    estimatedMinutes: 6,
    evaluationMode: 'ornament',
    minHoldDuration: 0.05,
    maxHoldDuration: 0.35,
    pollInterval: 80,
    confirmPolls: 1,
  },
  {
    id: 'andolan-combo',
    lessonId: 'meend-gamak',
    title: 'Andolan — Ga then Dha',
    description:
      'Practice andolan on komal Ga, then move to komal Dha — the two most important andolan notes in Darbari and Todi.',
    notes: ['Ga(k)∿', 'Dha(k)∿', 'Ga(k)∿', 'Dha(k)∿', 'Ga(k)∿'],
    successMessage: 'Ga–Dha andolan pair — the signature sway of the serious raags.',
    estimatedMinutes: 8,
    evaluationMode: 'andolan',
    minHoldDuration: 4,
    toleranceCents: 25,
  },

  // ── alankar-theory (expanded — real class alankar drills) ──
  {
    id: 'alankar-quads',
    lessonId: 'alankar-theory',
    title: '4-Note Sliding Groups',
    description: 'Sliding groups of four across the saptak: Sa Re Ga Ma, Re Ga Ma Pa, Ga Ma Pa Dha, Ma Pa Dha Ni. The backbone of serious alankar practice.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Re', 'Ga', 'Ma', 'Pa', 'Ga', 'Ma', 'Pa', 'Dha', 'Ma', 'Pa', 'Dha', 'Ni'],
    successMessage: 'Quad groups — four notes per breath, evenly spaced.',
    estimatedMinutes: 8,
  },
  {
    id: 'alankar-perm-drill',
    lessonId: 'alankar-theory',
    title: 'Permutation Drill',
    description: 'A fixed scrambled order applied to every window — exactly how permutation alankars are drilled in class: 1-2-4-3 pattern repeated up the scale.',
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Re', 'Ga', 'Pa', 'Dha', 'Ga', 'Pa', 'Dha', 'Ni'],
    successMessage: 'Same scramble, new window — your fingers are memorizing patterns, not just notes.',
    estimatedMinutes: 7,
  },
  {
    id: 'alankar-palta-fast',
    lessonId: 'alankar-theory',
    title: 'Palta — Speed Round',
    description: 'The classic palta figure played twice through, faster than usual. Only attempt this after the slow version is clean.',
    notes: ['Sa', 'Re', 'Sa', 'Re', 'Ga', 'Re', 'Ga', 'Ma', 'Ga', 'Ma', 'Pa', 'Ma', 'Pa', 'Dha', 'Pa', 'Dha', 'Ni', 'Dha', 'Ni', 'S\u0307a', 'Ni'],
    successMessage: 'Fast palta — clarity at speed is the real test of alankar mastery.',
    estimatedMinutes: 6,
    evaluationMode: 'ornament',
    minHoldDuration: 0.08,
    maxHoldDuration: 0.4,
    pollInterval: 100,
    confirmPolls: 1,
  },

  // ── taal-intro (expanded rhythm cycles) ──
  {
    id: 'taal-jhaptal',
    lessonId: 'taal-intro',
    title: 'Jhaptal — 10-Beat Cycle',
    description: 'Jhaptal has 10 beats in a 2+3+2+3 feel. Play one swar per beat through the cycle and feel where sam lands.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'Sa', 'Re', 'Sa'],
    successMessage: 'Jhaptal — the asymmetric 10-beat cycle that dances differently from Teentaal.',
    estimatedMinutes: 7,
    evaluationMode: 'rhythm',
    targetBpm: 70,
  },
  {
    id: 'taal-rupak',
    lessonId: 'taal-intro',
    title: 'Rupak — 7-Beat Cycle',
    description: 'Rupak is 7 beats (3+2+2) — the most common taal after Teentaal. The khali falls on beat 4.',
    notes: ['Sa', 'Ga', 'Ma', 'Pa', 'Dha', 'Ma', 'Sa'],
    successMessage: 'Rupak — short, lilting, and everywhere in light classical music.',
    estimatedMinutes: 6,
    evaluationMode: 'rhythm',
    targetBpm: 80,
  },
  {
    id: 'taal-dadra',
    lessonId: 'taal-intro',
    title: 'Dadra — 6-Beat Cycle',
    description: 'Dadra is a gentle 6-beat cycle beloved in thumri and light genres. Feel the relaxed two-beat groupings.',
    notes: ['Sa', 'Re', 'Ga', 'Pa', 'Dha', 'Sa'],
    successMessage: 'Dadra — the easiest cycle to internalize; let it swing.',
    estimatedMinutes: 6,
    evaluationMode: 'rhythm',
    targetBpm: 90,
  },

  // ── laya-tempo (expanded) ──
  {
    id: 'laya-acceleration',
    lessonId: 'laya-tempo',
    title: 'Acceleration Ladder',
    description: 'Play the saptak once slowly, once medium, once fast — clean notes at every speed. Speed is earned, never forced.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Three speeds, one clean sound — laya control is coming along.',
    estimatedMinutes: 7,
  },

  // ── aaroh-avaroh (expanded) ──
  {
    id: 'aaroh-avaroh-slow-link',
    lessonId: 'aaroh-avaroh',
    title: 'Sampurna — Slow Linked',
    description: 'The full sampurna saptak with over a second per note. This is how alankars are born — never skip the slow version.',
    notes: ['Sa', 'Re', 'Ga', 'Ma', 'Pa', 'Dha', 'Ni', 'S\u0307a', 'Ni', 'Dha', 'Pa', 'Ma', 'Ga', 'Re', 'Sa'],
    successMessage: 'Slow and linked — the patience phase of every great bansuri player.',
    estimatedMinutes: 10,
    minHoldDuration: 1.2,
  },
  {
    id: 'aaroh-octave-zigzag',
    lessonId: 'aaroh-avaroh',
    title: 'Octave Zigzag',
    description: 'Bounce between madhya and taar saptak: lower Sa–Re–Ga then upper Sa–Ni–Dha, and back. Classic octave-jump drill.',
    notes: ['Sa', 'Re', 'Ga', 'S\u0307a', 'Ni', 'Dha', 'S\u0307a', 'Sa', 'Re', 'Ga', 'S\u0307a'],
    successMessage: 'Octave jumps clean — your overblow is getting reliable.',
    estimatedMinutes: 7,
  },

  // ── breath-tone (expanded) ──
  {
    id: 'breath-sa-marathon',
    lessonId: 'breath-tone',
    title: 'Sa Marathon — 10 Seconds',
    description: 'Hold Sa for a full 10 seconds with perfectly steady pitch and volume. If the pitch wavers, you are pushing too hard.',
    notes: ['Sa'],
    successMessage: 'Ten seconds of unwavering Sa — breath support is the bansuri player\'s superpower.',
    estimatedMinutes: 4,
    minHoldDuration: 10,
    evaluationMode: 'long-tone',
  },
]

export function getExerciseById(id: string): PracticeExercise | undefined {
  return LESSON_EXERCISES.find((e) => e.id === id)
}

export function getExercisesByLesson(lessonId: string): PracticeExercise[] {
  return LESSON_EXERCISES.filter((e) => e.lessonId === lessonId)
}

export function getExercisesGroupedByLesson(): {
  lessonId: string
  exercises: PracticeExercise[]
}[] {
  const seen = new Set<string>()
  const groups: { lessonId: string; exercises: PracticeExercise[] }[] = []
  for (const ex of LESSON_EXERCISES) {
    if (!seen.has(ex.lessonId)) {
      seen.add(ex.lessonId)
      groups.push({
        lessonId: ex.lessonId,
        exercises: getExercisesByLesson(ex.lessonId),
      })
    }
  }
  return groups
}
