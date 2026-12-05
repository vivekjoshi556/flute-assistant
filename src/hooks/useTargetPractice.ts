import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { FluteKey, NoteResult, PracticeSession } from '../types'
import type { NoteTarget } from '../music/register'
import { matchToTarget, getTargetFrequency, noteTargetLabel } from '../music/register'
import { noteDistance, centsToTuningLabel } from '../music/notes'
import { LONG_TONE_TOLERANCE_CENTS } from '../music/longTone'
import { usePitchDetection } from './usePitchDetection'
import { usePitchChart } from './usePitchChart'
import { usePracticeFeedback } from './usePracticeFeedback'
import type { FeedbackState } from '../components/PracticeLayout'

const DEFAULT_CENTS_TOLERANCE = 35
const CONFIDENCE_THRESHOLD = 0.65
const DEFAULT_CONFIRM_POLLS = 2 // consecutive matching polls required before advancing
const DEFAULT_POLL_INTERVAL = 400 // ms

export type PracticePhase = 'play' | 'done'

interface UseTargetPracticeOptions {
  fluteKey: FluteKey
  targets: NoteTarget[]
  enabled: boolean
  loop?: boolean
  onComplete?: () => void
  /** Minimum duration in seconds to hold each note before advancing (for long-tone practice) */
  minHoldDuration?: number
  /** Pitch tolerance in cents (default 35) */
  toleranceCents?: number
  /** Number of consecutive matching polls required before advancing */
  confirmPolls?: number
  /** Polling interval in milliseconds */
  pollInterval?: number
  /** Evaluation mode for specialized behavior */
  evaluationMode?: 'standard' | 'long-tone' | 'ornament' | 'rhythm' | 'glide' | 'stability' | 'andolan' | 'gamak'
  /** For stability mode: pitch stability threshold (0-100) */
  stabilityThreshold?: number
  /** For rhythm mode: BPM to calculate expected timing */
  targetBpm?: number
  /** Maximum duration in seconds for each note (for ornaments that require rapid execution) */
  maxHoldDuration?: number
  /** Middle (madhya) octave used as the reference for dot notation labels. */
  baseOctave?: number
}

export function useTargetPractice({
  fluteKey,
  targets,
  enabled,
  loop = false,
  onComplete,
  minHoldDuration,
  maxHoldDuration,
  toleranceCents = DEFAULT_CENTS_TOLERANCE,
  confirmPolls = DEFAULT_CONFIRM_POLLS,
  pollInterval = DEFAULT_POLL_INTERVAL,
  evaluationMode = 'standard',
  stabilityThreshold,
  targetBpm,
  baseOctave = 5,
}: UseTargetPracticeOptions) {
  // Long-tone holds use a tighter pitch margin — the exercise is about a
  // steady, centered pitch, not merely "close enough".
  const effectiveToleranceCents =
    evaluationMode === 'long-tone'
      ? Math.min(toleranceCents, LONG_TONE_TOLERANCE_CENTS)
      : toleranceCents

  const [phase, setPhase] = useState<PracticePhase>('play')
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loopCount, setLoopCount] = useState(0)
  const [micOn, setMicOn] = useState(enabled)
  const [holdElapsedMs, setHoldElapsedMs] = useState(0)

  const startTimeRef = useRef(0)
  const noteResultsRef = useRef<NoteResult[]>([])
  const [struggling, setStruggling] = useState(false)

  // Consecutive-match confirmation state: require confirmPolls consecutive
  // matching readings before advancing to filter out transient/adjacent notes.
  const confirmCountRef = useRef(0)
  const pendingCentsRef = useRef<number[]>([])
  const firstMatchTimeRef = useRef(0)

  // Glide tracking: track pitch transitions for meend exercises
  const glideTransitionHistoryRef = useRef<{ frequency: number; timestamp: number }[]>([])
  const lastMatchedFrequencyRef = useRef(0)
  const previousTargetFrequencyRef = useRef(0)

  // Rhythm tracking: track note onset times for rhythm exercises
  const noteOnsetTimeRef = useRef(0)
  const expectedBeatTimeRef = useRef(0)

  // Oscillation tracking: track pitch oscillations for gamak/andolan
  const oscillationHistoryRef = useRef<{ frequency: number; timestamp: number }[]>([])
  const oscillationPeaksRef = useRef<number[]>([])

  const { reading, error } = usePitchDetection(fluteKey, micOn)
  const target = targets[currentIndex] ?? null
  const expectedFrequency = target
    ? getTargetFrequency(target, fluteKey)
    : null

  const targetLabel = target ? noteTargetLabel(target, baseOctave) : null

  const { points: chartPoints, clear: clearChart } = usePitchChart(
    reading.frequency,
    expectedFrequency,
    micOn && phase !== 'done',
    reading.note,
    targetLabel,
  )

  const start = useCallback(() => {
    startTimeRef.current = Date.now()
    noteResultsRef.current = []
    confirmCountRef.current = 0
    pendingCentsRef.current = []
    firstMatchTimeRef.current = 0
    glideTransitionHistoryRef.current = []
    lastMatchedFrequencyRef.current = 0
    previousTargetFrequencyRef.current = 0
    oscillationHistoryRef.current = []
    oscillationPeaksRef.current = []
    noteOnsetTimeRef.current = 0
    setCurrentIndex(0)
    setLoopCount(0)
    setPhase('play')
    setStruggling(false)
    setHoldElapsedMs(0)
    clearChart()
    setMicOn(true)
  }, [clearChart])

  const isTargetMatch = useCallback(() => {
    if (!target || !reading.isPlaying) return false
    if (reading.confidence < CONFIDENCE_THRESHOLD) return false
    const { matches } = matchToTarget(reading.frequency, reading.note, reading.octave, target, fluteKey)
    return matches
  }, [target, reading, fluteKey])



  const targetCents = useMemo(() => {
    if (!target || !reading.isPlaying || reading.frequency <= 0) return 0
    const expected = getTargetFrequency(target, fluteKey)
    return Math.round(1200 * Math.log2(reading.frequency / expected))
  }, [target, reading.frequency, reading.isPlaying, fluteKey])

  const isNoteClose = useCallback(() => {
    if (!isTargetMatch()) return false
    return Math.abs(targetCents) > effectiveToleranceCents
  }, [isTargetMatch, targetCents, effectiveToleranceCents])

  const rawFeedback: FeedbackState = useMemo(() => {
    if (
      phase === 'play' &&
      target &&
      reading.isPlaying &&
      reading.note &&
      reading.confidence >= CONFIDENCE_THRESHOLD
    ) {
      if (!isTargetMatch()) {
        return {
          type: 'wrong',
          expectedLabel: noteTargetLabel(target, baseOctave),
          detectedLabel: reading.note,
          distance: noteDistance(target.note, reading.note),
        }
      }
      if (isNoteClose()) {
        return {
          type: 'close',
          cents: targetCents,
          label: `${centsToTuningLabel(targetCents)} (${targetCents > 0 ? '+' : ''}${targetCents} cents)`,
        }
      }
    }

    return { type: 'idle' }
  }, [phase, target, targets, reading, isTargetMatch, isNoteClose, targetCents])

  const feedback = usePracticeFeedback(rawFeedback)

  const showHints =
    phase === 'play' &&
    !!target &&
    (feedback.type === 'wrong' || struggling)

  // Keep a ref to the latest reading so interval callbacks can access it
  // without forcing effect re-runs on every pitch frame.
  const readingRef = useRef(reading)
  readingRef.current = reading

  // Reset confirmation state whenever the target note changes.
  useEffect(() => {
    confirmCountRef.current = 0
    pendingCentsRef.current = []
    firstMatchTimeRef.current = 0
    // Store the previous target's frequency for glide analysis
    const newTargetFreq = target ? getTargetFrequency(target, fluteKey) : 0
    previousTargetFrequencyRef.current = newTargetFreq
    // For glide mode: preserve glide history to capture transition from previous note
    // Don't reset it - we need to see the glide between notes
    if (evaluationMode !== 'glide') {
      glideTransitionHistoryRef.current = []
    }
    lastMatchedFrequencyRef.current = 0
    // Reset oscillation tracking
    oscillationHistoryRef.current = []
    oscillationPeaksRef.current = []
    // For rhythm mode: calculate expected beat time for this note
    if (evaluationMode === 'rhythm' && targetBpm) {
      const secondsPerBeat = 60.0 / targetBpm
      expectedBeatTimeRef.current = Date.now() / 1000 + secondsPerBeat
    }
    noteOnsetTimeRef.current = 0
  }, [currentIndex, target, fluteKey, evaluationMode, targetBpm])

  // Live hold timer: elapsed time since the current note started matching.
  // firstMatchTimeRef is reset on any non-match, so this only counts while
  // the player is holding the target in tune.
  useEffect(() => {
    const timer = setInterval(() => {
      setHoldElapsedMs(
        phase === 'play' && target && firstMatchTimeRef.current
          ? Date.now() - firstMatchTimeRef.current
          : 0,
      )
    }, 100)
    return () => clearInterval(timer)
  }, [phase, target])

  // Track pitch continuously for glide mode to capture meend transitions
  // This runs independently of the confirmation interval to catch the glide
  useEffect(() => {
    if (evaluationMode !== 'glide' || phase !== 'play' || !micOn) return

    const trackInterval = setInterval(() => {
      const r = readingRef.current
      if (r.isPlaying && r.frequency > 0 && r.confidence >= CONFIDENCE_THRESHOLD) {
        glideTransitionHistoryRef.current.push({
          frequency: r.frequency,
          timestamp: Date.now(),
        })
        // Keep only last 3 seconds of history
        const cutoff = Date.now() - 3000
        glideTransitionHistoryRef.current = glideTransitionHistoryRef.current.filter(
          (h) => h.timestamp > cutoff
        )
      }
    }, 50) // Track at 50ms intervals for smooth glide capture

    return () => clearInterval(trackInterval)
  }, [evaluationMode, phase, micOn])

  // Advance only after confirmPolls consecutive matching readings.
  // If minHoldDuration is specified, also require that duration to be met.
  // This small delay filters transient/adjacent note detections
  // and allows accuracy to be averaged over the confirmation window.
  useEffect(() => {
    if (phase !== 'play' || !target) return

    const interval = setInterval(() => {
      const r = readingRef.current
      if (!r.isPlaying || r.confidence < CONFIDENCE_THRESHOLD) {
        // Long-tone holds must be continuous: a silence or confidence
        // dropout breaks the hold just like a wrong pitch does.
        if (evaluationMode === 'long-tone') {
          confirmCountRef.current = 0
          pendingCentsRef.current = []
          firstMatchTimeRef.current = 0
        }
        return
      }

      const { matches } = matchToTarget(r.frequency, r.note, r.octave, target, fluteKey)
      const expected = getTargetFrequency(target, fluteKey)
      const centsOff = r.frequency > 0
        ? Math.abs(1200 * Math.log2(r.frequency / expected))
        : 999

      // For andolan/gamak modes: track oscillations continuously
      if ((evaluationMode === 'andolan' || evaluationMode === 'gamak') && r.frequency > 0) {
        oscillationHistoryRef.current.push({
          frequency: r.frequency,
          timestamp: Date.now(),
        })
        // Keep only last 2 seconds of oscillation history
        const cutoff = Date.now() - 2000
        oscillationHistoryRef.current = oscillationHistoryRef.current.filter(
          (h) => h.timestamp > cutoff
        )
      }

      if (matches && centsOff <= effectiveToleranceCents) {
        // Matching reading — accumulate confirmation
        if (confirmCountRef.current === 0) {
          firstMatchTimeRef.current = Date.now()
          lastMatchedFrequencyRef.current = r.frequency
          // For rhythm mode: record note onset time
          if (evaluationMode === 'rhythm') {
            noteOnsetTimeRef.current = Date.now() / 1000
          }
        }
        confirmCountRef.current += 1
        pendingCentsRef.current.push(centsOff)

        const holdDuration = (Date.now() - firstMatchTimeRef.current) / 1000
        const meetsMinHold = !minHoldDuration || holdDuration >= minHoldDuration
        const exceededMaxHold = maxHoldDuration && holdDuration > maxHoldDuration

        if (confirmCountRef.current >= confirmPolls && meetsMinHold) {
          // Confirmed — compute accuracy from averaged cents over the window
          setStruggling(false)
          const avgCents =
            pendingCentsRef.current.reduce((a, b) => a + b, 0) /
            pendingCentsRef.current.length
          let accuracy = Math.max(0, 100 - avgCents * 2)

          // Apply max hold duration penalty for ornaments (khatka, murki, kan swar)
          // If they played too slowly, penalize but still advance
          if (exceededMaxHold) {
            const slowPenalty = Math.min(30, ((holdDuration - maxHoldDuration!) / maxHoldDuration!) * 40)
            accuracy = Math.max(0, accuracy - slowPenalty)
          }

          // Apply stability penalty for stability mode
          if (evaluationMode === 'stability' && r.stability > 0 && accuracy > 0) {
            const threshold = stabilityThreshold ?? 70
            if (r.stability < threshold) {
              const stabilityPenalty = ((threshold - r.stability) / threshold) * 30
              accuracy = Math.max(0, accuracy - stabilityPenalty)
            }
          }

          // Apply glide smoothness penalty for glide mode
          if (evaluationMode === 'glide' && glideTransitionHistoryRef.current.length > 2) {
            const transitions = glideTransitionHistoryRef.current
            let maxJump = 0
            let totalJump = 0
            let jumpCount = 0

            // Analyze frequency changes to detect discontinuous jumps vs smooth glides
            for (let i = 1; i < transitions.length; i++) {
              const jump = Math.abs(transitions[i].frequency - transitions[i - 1].frequency)
              maxJump = Math.max(maxJump, jump)
              totalJump += jump
              jumpCount++
            }

            const avgJump = jumpCount > 0 ? totalJump / jumpCount : 0

            // Penalize large frequency jumps (> 80 cents between consecutive readings)
            // This detects tonguing/jumping vs smooth gliding
            const jumpCents = 1200 * Math.log2(1 + maxJump / expected)
            if (jumpCents > 80) {
              const glidePenalty = Math.min(25, (jumpCents - 80) / 2)
              accuracy = Math.max(0, accuracy - glidePenalty)
            }

            // Additional penalty if average jump is high (indicates rough playing)
            const avgJumpCents = 1200 * Math.log2(1 + avgJump / expected)
            if (avgJumpCents > 30) {
              const roughnessPenalty = Math.min(15, (avgJumpCents - 30) / 3)
              accuracy = Math.max(0, accuracy - roughnessPenalty)
            }

            // Bonus for very smooth glides (avg jump < 15 cents)
            if (avgJumpCents < 15) {
              accuracy = Math.min(100, accuracy + 5)
            }
          }

          // Apply rhythm timing penalty for rhythm mode
          if (evaluationMode === 'rhythm' && targetBpm && noteOnsetTimeRef.current > 0) {
            const secondsPerBeat = 60.0 / targetBpm
            const timingError = Math.abs(noteOnsetTimeRef.current - expectedBeatTimeRef.current)
            // Convert timing error to percentage of beat duration
            const timingErrorPercent = (timingError / secondsPerBeat) * 100
            // Penalize if note is more than 20% off from expected beat
            if (timingErrorPercent > 20) {
              const rhythmPenalty = Math.min(30, (timingErrorPercent - 20) * 1.5)
              accuracy = Math.max(0, accuracy - rhythmPenalty)
            }
          }

          // Apply andolan oscillation check: reward controlled microtonal oscillation
          if (evaluationMode === 'andolan' && oscillationHistoryRef.current.length > 10) {
            const oscHistory = oscillationHistoryRef.current
            const expected = getTargetFrequency(target, fluteKey)

            // Calculate standard deviation of frequencies
            const frequencies = oscHistory.map((h) => h.frequency)
            const meanFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length
            const variance = frequencies.reduce((sum, f) => sum + Math.pow(f - meanFreq, 2), 0) / frequencies.length
            const stdDev = Math.sqrt(variance)

            // Convert std deviation to cents
            const oscillationCents = 1200 * Math.log2(1 + stdDev / expected)

            // Andolan requires oscillation between 10-40 cents (microtonal wave)
            // Too flat (<10 cents) = no oscillation = penalty
            // Too wide (>40 cents) = out of control = penalty
            if (oscillationCents < 10) {
              const noOscillationPenalty = 25
              accuracy = Math.max(0, accuracy - noOscillationPenalty)
            } else if (oscillationCents > 40) {
              const excessiveOscillationPenalty = Math.min(20, (oscillationCents - 40) * 0.5)
              accuracy = Math.max(0, accuracy - excessiveOscillationPenalty)
            }

            // Bonus for being in the sweet spot (15-30 cents)
            if (oscillationCents >= 15 && oscillationCents <= 30) {
              accuracy = Math.min(100, accuracy + 5)
            }
          }

          // Apply gamak oscillation check: reward heavy oscillation between two notes
          if (evaluationMode === 'gamak' && oscillationHistoryRef.current.length > 10) {
            const oscHistory = oscillationHistoryRef.current
            const expected = getTargetFrequency(target, fluteKey)

            // Calculate standard deviation of frequencies
            const frequencies = oscHistory.map((h) => h.frequency)
            const meanFreq = frequencies.reduce((a, b) => a + b, 0) / frequencies.length
            const variance = frequencies.reduce((sum, f) => sum + Math.pow(f - meanFreq, 2), 0) / frequencies.length
            const stdDev = Math.sqrt(variance)

            // Convert std deviation to cents
            const oscillationCents = 1200 * Math.log2(1 + stdDev / expected)

            // Gamak requires wider oscillation (40-120 cents) between two notes
            // Too flat (<40 cents) = not enough oscillation = penalty
            // Too narrow = doesn't reach the other note
            if (oscillationCents < 40) {
              const weakOscillationPenalty = 30
              accuracy = Math.max(0, accuracy - weakOscillationPenalty)
            } else if (oscillationCents > 120) {
              const excessiveOscillationPenalty = Math.min(15, (oscillationCents - 120) * 0.3)
              accuracy = Math.max(0, accuracy - excessiveOscillationPenalty)
            }

            // Bonus for being in the sweet spot (60-100 cents)
            if (oscillationCents >= 60 && oscillationCents <= 100) {
              accuracy = Math.min(100, accuracy + 5)
            }
          }

          noteResultsRef.current.push({
            note: target.note,
            expectedNote: target.note,
            detectedNote: r.note,
            accuracy,
            durationHeld: Math.max(minHoldDuration || 0.4, holdDuration),
            octave: target.octave,
            variant: target.variant || 'shuddha',
          })

          // Reset confirmation state for the next note
          confirmCountRef.current = 0
          pendingCentsRef.current = []
          firstMatchTimeRef.current = 0
          glideTransitionHistoryRef.current = []
          lastMatchedFrequencyRef.current = 0
          noteOnsetTimeRef.current = 0

          const next = currentIndex + 1
          if (next >= targets.length) {
            if (loop) {
              setCurrentIndex(0)
              setLoopCount((c) => c + 1)
            } else {
              setPhase('done')
              setMicOn(false)
              onComplete?.()
            }
          } else {
            setCurrentIndex(next)
          }
        }
      } else {
        // Non-match — reset confirmation counter
        confirmCountRef.current = 0
        pendingCentsRef.current = []
        firstMatchTimeRef.current = 0
        if (r.isPlaying && r.note && !matches) {
          setStruggling(true)
        }
      }
    }, pollInterval)
    return () => clearInterval(interval)
  }, [phase, target, currentIndex, targets.length, fluteKey, loop, onComplete, effectiveToleranceCents, confirmPolls, pollInterval, minHoldDuration, maxHoldDuration, evaluationMode, stabilityThreshold, targetBpm])

  const buildSession = (
    mode: PracticeSession['mode'],
    extra?: Partial<PracticeSession>,
  ): PracticeSession => {
    const endTime = Date.now()
    const results = noteResultsRef.current
    const accuracies = results.map((r) => r.accuracy)
    return {
      id: crypto.randomUUID(),
      mode,
      startTime: startTimeRef.current,
      endTime,
      averageAccuracy:
        accuracies.length > 0
          ? accuracies.reduce((a, b) => a + b, 0) / accuracies.length
          : 0,
      bestAccuracy: accuracies.length > 0 ? Math.max(...accuracies) : 0,
      noteResults: results,
      ...extra,
    }
  }

  const finishEarly = () => setMicOn(false)

  return {
    phase,
    currentIndex,
    loopCount,
    target,
    targets,
    reading,
    chartPoints,
    feedback,
    showHints,
    error,
    micOn,
    start,
    finishEarly,
    buildSession,
    targetCents,
    noteResults: noteResultsRef.current,
    holdElapsedMs,
  }
}
