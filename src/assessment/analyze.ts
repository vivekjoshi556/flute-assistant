import { detectPitchYIN } from '../audio/yin'
import type { IndianNote, FluteKey } from '../types'
import { frequencyToIndianNote, getNoteFrequency } from '../music/notes'
import type { ExpectedNote, PitchFrame, AssessmentMetrics, NoteSegment, AssessmentTask } from './types'

// ─── Offline pitch analysis ──────────────────────────────────────────────────
// Reuses the same YIN detector as live practice, run over decoded audio so
// recordings can be analyzed after the fact (and re-analyzed later).

const FRAME_SIZE = 2048
const HOP = 1024
const MIN_CONFIDENCE = 0.35

export async function decodeToMono(blob: Blob): Promise<{ samples: Float32Array; sampleRate: number }> {
  const arrayBuf = await blob.arrayBuffer()
  const ctx = new OfflineAudioContext(1, 1, 44100)
  const audioBuf = await ctx.decodeAudioData(arrayBuf)
  // Mix down to mono
  const numCh = audioBuf.numberOfChannels
  const len = audioBuf.length
  const mono = new Float32Array(len)
  for (let ch = 0; ch < numCh; ch++) {
    const data = audioBuf.getChannelData(ch)
    for (let i = 0; i < len; i++) mono[i] += data[i] / numCh
  }
  return { samples: mono, sampleRate: audioBuf.sampleRate }
}

/** Run YIN over the whole buffer, returning a frame every HOP samples. */
export function analyzePitchTrack(
  samples: Float32Array,
  sampleRate: number,
  fluteKey: FluteKey,
): PitchFrame[] {
  const frames: PitchFrame[] = []
  for (let start = 0; start + FRAME_SIZE <= samples.length; start += HOP) {
    const buf = samples.subarray(start, start + FRAME_SIZE)
    const { frequency, confidence } = detectPitchYIN(buf, sampleRate)
    let rms = 0
    for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i]
    rms = Math.sqrt(rms / buf.length)
    const t = start / sampleRate

    if (frequency <= 0 || confidence < MIN_CONFIDENCE || rms < 0.015) {
      frames.push({ t, frequency: 0, note: null, cents: null, confidence, volume: rms })
      continue
    }

    const info = frequencyToIndianNote(frequency, fluteKey)
    frames.push({
      t,
      frequency,
      note: info?.note ?? null,
      cents: info?.cents ?? null,
      confidence,
      volume: rms,
    })
  }
  return frames
}

// ─── Expected frequency helpers ──────────────────────────────────────────────

export function expectedFrequency(exp: ExpectedNote, fluteKey: FluteKey, baseOctave: number): number {
  const freq = getNoteFrequency(exp.note, fluteKey, baseOctave + (exp.octaveOffset ?? 0))
  if (exp.variant === 'komal') return freq * Math.pow(2, -1 / 12)
  if (exp.variant === 'teevra') return freq * Math.pow(2, 1 / 12)
  return freq
}

function centsBetween(freq: number, target: number): number {
  if (freq <= 0 || target <= 0) return NaN
  return 1200 * Math.log2(freq / target)
}

function stddev(values: number[]): number {
  if (values.length < 2) return 0
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length
  return Math.sqrt(variance)
}

function median(values: number[]): number {
  if (values.length === 0) return NaN
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

// ─── Task analysis ───────────────────────────────────────────────────────────

const NOTE_TOLERANCE_CENTS = 50

function voicedSpan(frames: PitchFrame[]): { start: number; end: number } | null {
  const voiced = frames.filter((f) => f.frequency > 0 && f.confidence >= MIN_CONFIDENCE)
  if (voiced.length < 3) return null
  return { start: voiced[0].t, end: voiced[voiced.length - 1].t }
}

/** Equal-window segmentation: split the voiced span into N windows (one per
 *  expected note) and score each window's median pitch against its target.
 *  Simple, repeat-safe, and honest about its limits (timing is not judged). */
function analyzeSequence(
  frames: PitchFrame[],
  task: AssessmentTask,
  fluteKey: FluteKey,
  baseOctave: number,
): { metrics: AssessmentMetrics; segments: NoteSegment[] } {
  const expected = task.expected ?? []
  const span = voicedSpan(frames)
  const limitations = [
    'Pitch detection cannot judge tone quality, breath support, or expression.',
    'Timing is approximated by equal windows — rubato phrasing is not penalized but also not measured precisely.',
    'Microphone quality and room noise can affect results.',
  ]

  if (!span || expected.length === 0) {
    return {
      metrics: {
        score: 0,
        noteAccuracy: 0,
        medianAbsCents: null,
        meanStabilityCents: null,
        missedNoteRate: 1,
        limitations: ['No usable pitch detected — check microphone and try again.'],
      },
      segments: [],
    }
  }

  const totalDur = span.end - span.start
  const windowDur = totalDur / expected.length
  const segments: NoteSegment[] = []
  const allAbsCents: number[] = []
  const allStabilities: number[] = []

  for (let i = 0; i < expected.length; i++) {
    const wStart = span.start + i * windowDur
    const wEnd = wStart + windowDur
    const expFreq = expectedFrequency(expected[i], fluteKey, baseOctave)

    const windowFrames = frames.filter(
      (f) => f.t >= wStart && f.t < wEnd && f.frequency > 0 && f.confidence >= MIN_CONFIDENCE,
    )

    const centsVals = windowFrames
      .map((f) => centsBetween(f.frequency, expFreq))
      .filter((c) => !Number.isNaN(c))
    const medianCents = centsVals.length > 0 ? median(centsVals) : null
    const stability = centsVals.length > 1 ? stddev(centsVals) : null
    const coverage = frames.filter((f) => f.t >= wStart && f.t < wEnd && f.frequency > 0).length /
      Math.max(1, frames.filter((f) => f.t >= wStart && f.t < wEnd).length)

    // Detect which note was actually played (nearest mapped note in window)
    let detected: IndianNote | null = null
    if (windowFrames.length > 0) {
      const noteCounts = new Map<IndianNote, number>()
      for (const f of windowFrames) {
        if (f.note) noteCounts.set(f.note, (noteCounts.get(f.note) ?? 0) + 1)
      }
      let best = 0
      for (const [n, c] of noteCounts) {
        if (c > best) { best = c; detected = n }
      }
    }

    const correct = medianCents !== null && Math.abs(medianCents) <= NOTE_TOLERANCE_CENTS
    if (medianCents !== null) allAbsCents.push(Math.abs(medianCents))
    if (stability !== null) allStabilities.push(stability)

    segments.push({
      expected: expected[i],
      detected,
      medianCents,
      stabilityCents: stability,
      coverage,
      correct,
    })
  }

  const correctCount = segments.filter((s) => s.correct).length
  const noteAccuracy = correctCount / expected.length
  const missedNoteRate = segments.filter((s) => s.medianCents === null).length / expected.length
  const medianAbsCents = allAbsCents.length > 0 ? median(allAbsCents) : null
  const meanStability = allStabilities.length > 0
    ? allStabilities.reduce((a, b) => a + b, 0) / allStabilities.length
    : null

  // Score: 65% accuracy, 20% pitch closeness, 15% stability
  const accuracyPart = noteAccuracy * 100
  const closenessPart = medianAbsCents !== null ? Math.max(0, 100 - medianAbsCents * 1.5) : 0
  const stabilityPart = meanStability !== null ? Math.max(0, 100 - meanStability * 3) : 50
  const score = Math.round(accuracyPart * 0.65 + closenessPart * 0.2 + stabilityPart * 0.15)

  return {
    metrics: {
      score,
      noteAccuracy,
      medianAbsCents,
      meanStabilityCents: meanStability,
      missedNoteRate,
      limitations,
      segments,
    },
    segments,
  }
}

function analyzeSustained(
  frames: PitchFrame[],
  task: AssessmentTask,
  fluteKey: FluteKey,
  baseOctave: number,
): AssessmentMetrics {
  const target = task.targetNote
  const voiced = frames.filter((f) => f.frequency > 0 && f.confidence >= MIN_CONFIDENCE)
  const limitations = [
    'Pitch stability is measured; tone quality and breath support are not.',
    'A steady pitch does not prove good tone — listen back to the recording.',
    'Microphone placement and room noise affect results.',
  ]

  if (!target || voiced.length < 10) {
    return {
      score: 0,
      noteAccuracy: 0,
      medianAbsCents: null,
      meanStabilityCents: null,
      missedNoteRate: 1,
      voicedSeconds: voiced.length * (HOP / 44100),
      limitations: ['Too little voiced audio detected.'],
    }
  }

  const expFreq = expectedFrequency(target, fluteKey, baseOctave)
  const centsVals = voiced.map((f) => centsBetween(f.frequency, expFreq)).filter((c) => !Number.isNaN(c))
  const stability = stddev(centsVals)
  const medianC = median(centsVals)

  // Drift: median cents of last 20% vs first 20%
  const n = centsVals.length
  const first20 = centsVals.slice(0, Math.max(1, Math.floor(n * 0.2)))
  const last20 = centsVals.slice(Math.max(0, Math.floor(n * 0.8)))
  const drift = Math.abs(median(last20) - median(first20))

  const inTuneRatio = centsVals.filter((c) => Math.abs(c) <= NOTE_TOLERANCE_CENTS).length / centsVals.length
  const durationScore = Math.min(1, voiced.length * (HOP / 44100) / Math.max(4, task.estimatedSeconds * 0.5))

  const score = Math.round(
    inTuneRatio * 45 +
    Math.max(0, 30 - stability * 1.5) +
    Math.max(0, 25 - drift * 0.8) +
    durationScore * 10 - 10,
  )

  return {
    score: Math.max(0, Math.min(100, score)),
    noteAccuracy: inTuneRatio,
    medianAbsCents: medianCents(Math.abs(medianC)),
    meanStabilityCents: stability,
    missedNoteRate: 0,
    driftCents: drift,
    voicedSeconds: voiced.length * (HOP / 44100),
    limitations,
  }
}

function medianCents(v: number): number { return v }

/** Capture-only tasks (phrase, pulse): produce detected sequence + duration;
 *  no quality score — these need self/teacher review. */
function analyzeCapture(frames: PitchFrame[]): AssessmentMetrics {
  const voiced = frames.filter((f) => f.frequency > 0 && f.confidence >= MIN_CONFIDENCE && f.note)
  const detectedSequence = voiced.map((f) => ({ note: f.note as IndianNote, t: f.t }))
  // Collapse consecutive duplicates for readability
  const collapsed: { note: IndianNote; t: number }[] = []
  for (const d of detectedSequence) {
    if (collapsed.length === 0 || collapsed[collapsed.length - 1].note !== d.note) {
      collapsed.push(d)
    }
  }
  return {
    score: -1, // not machine-scored
    noteAccuracy: 0,
    medianAbsCents: null,
    meanStabilityCents: null,
    missedNoteRate: 0,
    voicedSeconds: voiced.length * (HOP / 44100),
    limitations: [
      'This task is captured for self-review or teacher feedback — pitch data alone cannot judge it.',
      'Use the structured checklist after listening back.',
    ],
    detectedSequence: collapsed.slice(0, 200),
  }
}

export function analyzeRecording(
  frames: PitchFrame[],
  task: AssessmentTask,
  fluteKey: FluteKey,
  baseOctave: number,
): AssessmentMetrics {
  switch (task.kind) {
    case 'swaras':
    case 'alankar':
    case 'register':
      return analyzeSequence(frames, task, fluteKey, baseOctave).metrics
    case 'sustained':
      return analyzeSustained(frames, task, fluteKey, baseOctave)
    case 'phrase':
    case 'pulse':
      return analyzeCapture(frames)
  }
}
