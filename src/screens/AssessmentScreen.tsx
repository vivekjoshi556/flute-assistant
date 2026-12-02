import { useCallback, useEffect, useRef, useState } from 'react'
import { Layout } from '../components/Layout'
import { useApp } from '../context/AppContext'
import { ASSESSMENT_TASKS, getAssessmentTask } from '../assessment/tasks'
import { decodeToMono, analyzePitchTrack, analyzeRecording } from '../assessment/analyze'
import {
  loadAssessmentMeta,
  saveRecordingBlob,
  getRecordingBlob,
  deleteRecordingBlob,
  addAssessmentRecord,
  deleteAssessmentRecord,
} from '../assessment/db'
import type { AssessmentRecording, AssessmentTask, AssessmentMetrics, PitchFrame } from '../assessment/types'
import type { AppSettings } from '../types'
import { saveAssessmentMeta } from '../assessment/db'

type View =
  | { name: 'home' }
  | { name: 'intro'; task: AssessmentTask }
  | { name: 'recording'; task: AssessmentTask }
  | { name: 'analyzing'; task: AssessmentTask; blob: Blob }
  | { name: 'results'; task: AssessmentTask; record: AssessmentRecording; blob: Blob }

function fmtMetrics(m: AssessmentMetrics): { label: string; value: string; good?: boolean }[] {
  const out: { label: string; value: string; good?: boolean }[] = []
  if (m.score >= 0) out.push({ label: 'Score', value: `${m.score}/100` })
  if (m.noteAccuracy > 0 || m.score >= 0) {
    out.push({ label: 'Note accuracy', value: `${Math.round(m.noteAccuracy * 100)}%`, good: m.noteAccuracy >= 0.8 })
  }
  if (m.medianAbsCents !== null) {
    out.push({ label: 'Median pitch deviation', value: `±${Math.round(m.medianAbsCents)} cents`, good: m.medianAbsCents <= 25 })
  }
  if (m.meanStabilityCents !== null) {
    out.push({ label: 'Pitch stability', value: `±${m.meanStabilityCents.toFixed(0)} cents`, good: m.meanStabilityCents <= 20 })
  }
  if (m.missedNoteRate > 0) {
    out.push({ label: 'Missed notes', value: `${Math.round(m.missedNoteRate * 100)}%`, good: m.missedNoteRate <= 0.1 })
  }
  if (m.driftCents !== undefined && m.driftCents !== null) {
    out.push({ label: 'Pitch drift', value: `±${Math.round(m.driftCents)} cents`, good: m.driftCents <= 30 })
  }
  if (m.voicedSeconds !== undefined) {
    out.push({ label: 'Voiced duration', value: `${m.voicedSeconds.toFixed(1)}s` })
  }
  return out
}

export function AssessmentScreen() {
  const { settings, curriculum } = useApp()
  const [view, setView] = useState<View>({ name: 'home' })
  const [records, setRecords] = useState<AssessmentRecording[]>(() => loadAssessmentMeta())
  const [micError, setMicError] = useState<string | null>(null)

  const refreshRecords = useCallback(() => setRecords(loadAssessmentMeta()), [])

  const latestFor = (taskId: string) => records.find((r) => r.taskId === taskId)
  const baselineFor = (taskId: string) => records.find((r) => r.taskId === taskId && r.kind === 'baseline')

  return (
    <Layout backTo="/curriculum">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {view.name === 'home' && (
          <HomeView
            records={records}
            latestFor={latestFor}
            baselineFor={baselineFor}
            onStart={(task) => setView({ name: 'intro', task })}
            onDelete={async (id) => {
              await deleteRecordingBlob(id)
              deleteAssessmentRecord(id)
              refreshRecords()
            }}
            onPlay={async (id) => {
              const blob = await getRecordingBlob(id)
              if (blob) {
                const url = URL.createObjectURL(blob)
                const audio = new Audio(url)
                audio.onended = () => URL.revokeObjectURL(url)
                audio.play()
              }
            }}
          />
        )}
        {view.name === 'intro' && (
          <IntroView
            task={view.task}
            micError={micError}
            onBack={() => setView({ name: 'home' })}
            onRecord={() => setView({ name: 'recording', task: view.task })}
          />
        )}
        {view.name === 'recording' && (
          <RecordingView
            task={view.task}
            onDone={(blob) => setView({ name: 'analyzing', task: view.task, blob })}
            onCancel={() => setView({ name: 'intro', task: view.task })}
            setMicError={setMicError}
          />
        )}
        {view.name === 'analyzing' && (
          <AnalyzingView
            task={view.task}
            blob={view.blob}
            settings={settings}
            curriculum={curriculum}
            onComplete={(record) => {
              refreshRecords()
              setView({ name: 'results', task: view.task, record, blob: view.blob })
            }}
          />
        )}
        {view.name === 'results' && (
          <ResultsView
            task={view.task}
            record={view.record}
            blob={view.blob}
            baseline={baselineFor(view.task.id)}
            onHome={() => setView({ name: 'home' })}
            onNext={() => {
              const idx = ASSESSMENT_TASKS.findIndex((t) => t.id === view.task.id)
              const next = ASSESSMENT_TASKS[idx + 1]
              if (next) setView({ name: 'intro', task: next })
              else setView({ name: 'home' })
            }}
          />
        )}
      </div>
    </Layout>
  )
}

// ─── Home / task list ────────────────────────────────────────────────────────

function HomeView({
  records,
  latestFor,
  baselineFor,
  onStart,
  onDelete,
  onPlay,
}: {
  records: AssessmentRecording[]
  latestFor: (id: string) => AssessmentRecording | undefined
  baselineFor: (id: string) => AssessmentRecording | undefined
  onStart: (task: AssessmentTask) => void
  onDelete: (id: string) => void
  onPlay: (id: string) => void
}) {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-text">Baseline Assessment</h1>
        <p className="text-sm text-text-muted mt-1">
          Record yourself on seven short tasks. Pitch-based metrics are measured
          automatically; musical qualities are captured for your own review.
          Recordings stay on this device.
        </p>
      </div>

      <div className="space-y-3 mb-8">
        {ASSESSMENT_TASKS.map((task, i) => {
          const latest = latestFor(task.id)
          const baseline = baselineFor(task.id)
          return (
            <div key={task.id} className="bg-surface-raised border border-border rounded-xl p-4">
              <div className="flex items-start gap-3">
                <span className="text-lg font-bold text-text-muted w-6">{i + 1}.</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-text">{task.title}</p>
                    {baseline && (
                      <span className="text-[9px] font-semibold uppercase tracking-wider bg-accent/15 text-accent border border-accent/30 rounded px-1.5 py-0.5">
                        baseline
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-text-muted mt-0.5">{task.instruction}</p>
                  <p className="text-sm text-accent font-medium mt-1">{task.prompt}</p>
                  {latest && (
                    <p className="text-[11px] text-text-muted mt-1">
                      Last: {new Date(latest.date).toLocaleDateString()}
                      {latest.metrics.score >= 0 && ` · score ${latest.metrics.score}`}
                      {latest.kind === 'baseline' ? ' · baseline' : ''}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => onStart(task)}
                  className="shrink-0 px-4 py-2 rounded-lg bg-accent text-surface text-sm font-semibold hover:bg-accent-soft transition-colors"
                >
                  {latest ? 'Re-assess' : 'Start'}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {/* History */}
      {records.length > 0 && (
        <section>
          <h2 className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-3">
            Recordings ({records.length})
          </h2>
          <div className="space-y-2">
            {records.map((r) => {
              const task = getAssessmentTask(r.taskId)
              return (
                <div key={r.id} className="flex items-center gap-3 bg-surface-raised border border-border rounded-lg px-3 py-2.5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-text truncate">{task?.title ?? r.taskId}</p>
                    <p className="text-[10px] text-text-muted">
                      {new Date(r.date).toLocaleString()} · {r.durationSeconds.toFixed(0)}s
                      {r.metrics.score >= 0 && ` · score ${r.metrics.score}`}
                      {r.kind === 'baseline' && ' · baseline'}
                    </p>
                  </div>
                  <button onClick={() => onPlay(r.id)} className="text-xs text-accent hover:underline shrink-0">
                    ▶ Play
                  </button>
                  <button onClick={() => onDelete(r.id)} className="text-xs text-text-muted hover:text-danger shrink-0">
                    Delete
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      )}
    </div>
  )
}

// ─── Task intro ──────────────────────────────────────────────────────────────

function IntroView({
  task,
  micError,
  onBack,
  onRecord,
}: {
  task: AssessmentTask
  micError: string | null
  onBack: () => void
  onRecord: () => void
}) {
  return (
    <div>
      <button onClick={onBack} className="text-sm text-text-muted hover:text-text mb-4">← All tasks</button>
      <div className="bg-surface-raised border border-border rounded-2xl p-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent mb-1">
          Task {ASSESSMENT_TASKS.findIndex((t) => t.id === task.id) + 1} of {ASSESSMENT_TASKS.length}
        </p>
        <h1 className="text-xl font-bold text-text mb-3">{task.title}</h1>
        <p className="text-sm text-text-muted mb-4">{task.instruction}</p>

        {task.sargamText && (
          <div className="bg-surface/60 border border-border rounded-xl p-4 mb-4 text-center">
            <p className="text-2xl font-medium text-text tracking-wider">{task.sargamText}</p>
          </div>
        )}

        <div className="bg-accent/5 border border-accent/20 rounded-xl p-3 mb-4">
          <p className="text-[11px] text-text-muted">
            <span className="font-semibold text-accent">What this measures:</span>{' '}
            {task.kind === 'sustained'
              ? 'pitch stability and drift over a held note.'
              : task.kind === 'phrase' || task.kind === 'pulse'
                ? 'captured for self-review — pitch data alone cannot judge this.'
                : 'note accuracy, pitch deviation and stability across the sequence.'}
            {' '}Tone quality and expression are never auto-scored.
          </p>
        </div>

        {micError && <p className="text-sm text-danger mb-3">{micError}</p>}

        <button
          onClick={onRecord}
          className="w-full py-3 rounded-xl bg-accent text-surface font-semibold hover:bg-accent-soft transition-colors"
        >
          ● Start Recording
        </button>
        <p className="text-center text-[10px] text-text-muted mt-2">
          Allow microphone access when prompted. Recording stays on this device.
        </p>
      </div>
    </div>
  )
}

// ─── Recording ───────────────────────────────────────────────────────────────

function RecordingView({
  task,
  onDone,
  onCancel,
  setMicError,
}: {
  task: AssessmentTask
  onDone: (blob: Blob) => void
  onCancel: () => void
  setMicError: (e: string | null) => void
}) {
  const [elapsed, setElapsed] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const recorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const streamRef = useRef<MediaStream | null>(null)
  const timerRef = useRef<number | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current)
    streamRef.current?.getTracks().forEach((t) => t.stop())
    recorderRef.current = null
  }, [])

  useEffect(() => {
    let cancelled = false
    async function start() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false },
        })
        if (cancelled) { stream.getTracks().forEach((t) => t.stop()); return }
        streamRef.current = stream
        const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : ''
        const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
        chunksRef.current = []
        rec.ondataavailable = (e) => { if (e.data.size > 0) chunksRef.current.push(e.data) }
        rec.onstop = () => {
          cleanup()
          const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' })
          onDone(blob)
        }
        recorderRef.current = rec
        rec.start(250)
        timerRef.current = window.setInterval(() => setElapsed((s) => s + 0.1), 100)
      } catch {
        setError('Microphone access denied or unavailable.')
        setMicError('Microphone access denied or unavailable.')
      }
    }
    start()
    return () => { cancelled = true; cleanup() }
  }, [cleanup, onDone, setMicError])

  const stop = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop()
    }
  }

  return (
    <div>
      <button onClick={onCancel} className="text-sm text-text-muted hover:text-text mb-4">← Cancel</button>
      <div className="bg-surface-raised border border-border rounded-2xl p-6 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent mb-2">{task.title}</p>
        <p className="text-lg font-medium text-text mb-4">{task.prompt}</p>
        <p className="text-4xl font-mono text-text mb-2">{elapsed.toFixed(1)}s</p>
        <p className="text-xs text-text-muted mb-6">
          Suggested: ~{task.estimatedSeconds}s — but play at your natural pace.
        </p>
        {error && <p className="text-sm text-danger mb-4">{error}</p>}
        <button
          onClick={stop}
          className="px-8 py-3 rounded-full bg-danger/20 text-danger border border-danger/40 font-semibold hover:bg-danger/30 transition-colors"
        >
          ■ Stop & Analyze
        </button>
      </div>
    </div>
  )
}

// ─── Analyzing ───────────────────────────────────────────────────────────────

function AnalyzingView({
  task,
  blob,
  settings,
  curriculum,
  onComplete,
}: {
  task: AssessmentTask
  blob: Blob
  settings: AppSettings
  curriculum: ReturnType<typeof useApp>['curriculum']
  onComplete: (record: AssessmentRecording) => void
}) {
  const [error, setError] = useState<string | null>(null)
  const ranRef = useRef(false)

  useEffect(() => {
    if (ranRef.current) return
    ranRef.current = true
    let cancelled = false

    async function run() {
      try {
        const { samples, sampleRate } = await decodeToMono(blob)
        const frames: PitchFrame[] = analyzePitchTrack(samples, sampleRate, settings.fluteKey)
        const metrics = analyzeRecording(frames, task, settings.fluteKey, settings.baseOctave)

        const existing = loadAssessmentMeta()
        const isFirst = !existing.some((r) => r.taskId === task.id)
        const record: AssessmentRecording = {
          id: crypto.randomUUID(),
          taskId: task.id,
          date: new Date().toISOString(),
          durationSeconds: samples.length / sampleRate,
          mimeType: blob.type,
          metrics,
          kind: isFirst ? 'baseline' : 'progress',
        }
        await saveRecordingBlob(record.id, blob)
        addAssessmentRecord(record)

        // Feed the machine score into the linked audit goal's progress
        // (capture-only tasks have score -1 and feed self-review instead).
        if (metrics.score >= 0) {
          curriculum.recordAssessmentScore(task.auditGoalId, metrics.score)
        }
        if (!cancelled) onComplete(record)
      } catch (err) {
        console.error(err)
        if (!cancelled) setError('Analysis failed — the recording may be too short or the format unsupported.')
      }
    }
    run()
    return () => { cancelled = true }
  }, [blob, task, settings, curriculum, onComplete])

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-danger mb-4">{error}</p>
        <button onClick={() => onComplete({
          id: '', taskId: task.id, date: new Date().toISOString(), durationSeconds: 0,
          mimeType: '', metrics: {
            score: -1, noteAccuracy: 0, medianAbsCents: null, meanStabilityCents: null,
            missedNoteRate: 0, limitations: ['Analysis failed.'],
          }, kind: 'progress',
        })} className="text-accent text-sm hover:underline">Skip & continue →</button>
      </div>
    )
  }

  return (
    <div className="text-center py-16">
      <div className="inline-block w-10 h-10 border-4 border-accent/30 border-t-accent rounded-full animate-spin mb-4" />
      <p className="text-text-muted">Analyzing pitch…</p>
      <p className="text-[10px] text-text-muted mt-1">Running YIN detection over your recording</p>
    </div>
  )
}

// ─── Results ─────────────────────────────────────────────────────────────────

function ResultsView({
  task,
  record,
  blob,
  baseline,
  onHome,
  onNext,
}: {
  task: AssessmentTask
  record: AssessmentRecording
  blob: Blob
  baseline: AssessmentRecording | undefined
  onHome: () => void
  onNext: () => void
}) {
  const [review, setReview] = useState<boolean[]>(task.selfReview?.map(() => false) ?? [])
  const [savedReview, setSavedReview] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const isCaptureOnly = record.metrics.score < 0
  const hasBaseline = baseline && baseline.id !== record.id

  const playRecording = () => {
    const url = URL.createObjectURL(blob)
    if (!audioRef.current) audioRef.current = new Audio()
    audioRef.current.src = url
    audioRef.current.onended = () => URL.revokeObjectURL(url)
    audioRef.current.play()
  }

  const saveSelfReview = () => {
    // Persist review answers onto the stored record (meta only — blob untouched)
    const records = loadAssessmentMeta()
    const idx = records.findIndex((r) => r.id === record.id)
    if (idx >= 0) {
      records[idx] = {
        ...records[idx],
        selfReview: { date: new Date().toISOString(), affirmed: review },
      }
      saveAssessmentMeta(records)
    }
    setSavedReview(true)
  }

  return (
    <div>
      <button onClick={onHome} className="text-sm text-text-muted hover:text-text mb-4">← All tasks</button>
      <div className="bg-surface-raised border border-border rounded-2xl p-6">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-accent mb-1">
          {task.title} — {record.kind === 'baseline' ? 'Baseline saved' : 'Attempt saved'}
        </p>
        <p className="text-xs text-text-muted mb-4">
          {new Date(record.date).toLocaleString()} · {record.durationSeconds.toFixed(1)}s
        </p>

        <button onClick={playRecording} className="mb-5 px-4 py-2 rounded-lg border border-accent/30 text-accent text-sm font-medium hover:bg-accent/10 transition-colors">
          ▶ Listen to your recording
        </button>

        {/* Machine metrics */}
        {!isCaptureOnly && (
          <div className="mb-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">
              Machine-measured
            </p>
            <div className="grid grid-cols-2 gap-2">
              {fmtMetrics(record.metrics).map((m) => (
                <div key={m.label} className="bg-surface/60 border border-border/60 rounded-lg p-3">
                  <p className={`text-lg font-bold ${m.good === false ? 'text-warning' : 'text-accent'}`}>{m.value}</p>
                  <p className="text-[10px] text-text-muted">{m.label}</p>
                </div>
              ))}
            </div>
            {hasBaseline && baseline.metrics.score >= 0 && (
              <p className="text-xs mt-2">
                {record.metrics.score >= baseline.metrics.score ? '▲' : '▼'}{' '}
                <span className={record.metrics.score >= baseline.metrics.score ? 'text-accent' : 'text-warning'}>
                  {record.metrics.score - baseline.metrics.score >= 0 ? '+' : ''}
                  {record.metrics.score - baseline.metrics.score} vs baseline ({baseline.metrics.score})
                </span>
              </p>
            )}
          </div>
        )}

        {/* Segment detail for sequence tasks */}
        {record.metrics.segments && record.metrics.segments.length > 0 && (
          <details className="mb-5">
            <summary className="text-xs text-accent cursor-pointer">Note-by-note breakdown</summary>
            <div className="mt-2 space-y-1">
              {record.metrics.segments.map((s, i) => (
                <div key={i} className="flex items-center justify-between text-xs bg-surface/60 border border-border/40 rounded px-3 py-1.5">
                  <span className="text-text-muted">Note {i + 1}: {s.expected.note}{s.expected.variant === 'komal' ? '(k)' : s.expected.variant === 'teevra' ? '(t)' : ''}</span>
                  <span className={s.correct ? 'text-accent' : 'text-danger'}>
                    {s.correct ? `✓ ${s.detected ?? ''}` : s.medianCents === null ? 'missed' : `${s.detected ?? '?'} (${Math.round(s.medianCents)}¢)`}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        {/* Detected sequence for capture tasks */}
        {record.metrics.detectedSequence && record.metrics.detectedSequence.length > 0 && (
          <div className="mb-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">
              Detected notes ({record.metrics.detectedSequence.length})
            </p>
            <p className="text-xs text-text font-mono bg-surface/60 border border-border/60 rounded-lg p-3 leading-relaxed">
              {record.metrics.detectedSequence.slice(0, 60).map((d) => d.note).join(' ')}
              {record.metrics.detectedSequence.length > 60 && ' …'}
            </p>
          </div>
        )}

        {/* Limitations — always shown */}
        <div className="bg-warning/5 border border-warning/20 rounded-xl p-3 mb-5">
          <p className="text-[11px] font-semibold text-warning mb-1">What this does NOT measure</p>
          <ul className="text-[11px] text-text-muted space-y-0.5">
            {record.metrics.limitations.map((l, i) => <li key={i}>· {l}</li>)}
          </ul>
        </div>

        {/* Self-review checklist */}
        {task.selfReview && task.selfReview.length > 0 && (
          <div className="mb-5">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-text-muted mb-2">
              Self-review (after listening)
            </p>
            <div className="space-y-2 mb-3">
              {task.selfReview.map((item, i) => (
                <label key={i} className="flex items-start gap-3 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={review[i] ?? false}
                    onChange={(e) => {
                      const next = [...review]
                      next[i] = e.target.checked
                      setReview(next)
                    }}
                    className="mt-0.5 accent-accent"
                  />
                  <span className="text-text">{item}</span>
                </label>
              ))}
            </div>
            <button
              onClick={saveSelfReview}
              disabled={savedReview}
              className="px-4 py-2 rounded-lg border border-border text-text-muted text-xs font-medium hover:border-accent/40 hover:text-accent transition-colors disabled:opacity-50"
            >
              {savedReview ? '✓ Saved with recording' : 'Save self-review'}
            </button>
          </div>
        )}

        <div className="flex gap-3">
          <button onClick={onHome} className="flex-1 py-2.5 rounded-xl border border-border text-text-muted text-sm font-medium hover:border-accent/40 transition-colors">
            Done
          </button>
          <button onClick={onNext} className="flex-1 py-2.5 rounded-xl bg-accent text-surface text-sm font-semibold hover:bg-accent-soft transition-colors">
            Next task →
          </button>
        </div>
      </div>
    </div>
  )
}
