import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useApp } from '../context/AppContext'
import { getGoalById, CURRICULUM_GOALS } from '../curriculum/index'
import { emptyGoalProgress } from '../curriculum/types'
import { targetPath, targetNavState } from '../music/course'
import { getExerciseById } from '../music/lessonExercises'
import { getAlankarById } from '../music/alankars'
import { getSargamById } from '../music/sargams'
import { TRACKS, PHASES } from '../curriculum/types'
import type { CourseTarget } from '../music/course'
import { useNavigate } from 'react-router-dom'

const STATUS_META: Record<string, { label: string; cls: string }> = {
  locked: { label: 'Locked', cls: 'bg-surface-overlay text-text-muted border-border' },
  available: { label: 'Available', cls: 'bg-surface-overlay text-text border-border' },
  'in-progress': { label: 'In progress', cls: 'bg-accent/10 text-accent border-accent/20' },
  'assessment-ready': { label: 'Ready to assess', cls: 'bg-warning/15 text-warning border-warning/30' },
  mastered: { label: 'Mastered', cls: 'bg-accent/15 text-accent border-accent/30' },
  'needs-revision': { label: 'Needs revision', cls: 'bg-danger/15 text-danger border-danger/30' },
  archived: { label: 'Archived', cls: 'bg-surface-overlay text-text-muted border-border' },
}

function targetLabel(target: CourseTarget): string {
  switch (target.kind) {
    case 'exercise':
      return getExerciseById(target.id ?? '')?.title ?? target.id ?? 'Exercise'
    case 'alankar':
      return getAlankarById(target.id ?? '')?.name ?? target.id ?? 'Alankar'
    case 'sargam':
      return getSargamById(target.id ?? '')?.name ?? target.id ?? 'Sargam'
    case 'guided':
      return `Guided Practice (${target.id})`
    case 'scale':
      return `Scale Trainer — ${target.id === 'descending' ? 'Descending' : 'Ascending'}`
    case 'difficult-notes':
      return 'Weak Spots Training'
    case 'free':
      return 'Free Practice'
  }
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      <h2 className="label-caps mb-3">
        {title}
      </h2>
      {children}
    </section>
  )
}

export function GoalDetailScreen() {
  const { goalId } = useParams<{ goalId: string }>()
  const navigate = useNavigate()
  const { curriculum, settings } = useApp()
  const [assessmentNote, setAssessmentNote] = useState('')
  const [affirmed, setAffirmed] = useState<boolean[]>([])

  const goal = goalId ? getGoalById(goalId) : undefined
  if (!goal) {
    return (
      <Layout>
        <div className="max-w-2xl mx-auto py-10 text-center">
          <p className="text-text-muted">Goal not found.</p>
          <Link to="/curriculum" className="text-accent text-sm hover:underline mt-2 inline-block">
            Back to Learning Path
          </Link>
        </div>
      </Layout>
    )
  }

  const info = curriculum.statusFor(goal)
  const meta = STATUS_META[info.status] ?? STATUS_META.available
  const track = TRACKS.find((t) => t.id === goal.track)
  const phase = PHASES.find((p) => p.id === goal.phase)
  const progress = info.progress
  const gp = curriculum.state.goals[goal.id] ?? emptyGoalProgress()
  const rubric = goal.mastery.rubric ?? []
  const isSelfAssessed = goal.mastery.kind === 'self' || goal.mastery.kind === 'mixed'

  // Initialize affirmed array to rubric length
  const affirmedState = affirmed.length === rubric.length ? affirmed : rubric.map(() => false)

  const handlePractice = (target: CourseTarget) => {
    navigate(targetPath(target), { state: { ...targetNavState(target), from: `/curriculum/goal/${goal.id}` } })
  }

  const handleSubmitAssessment = () => {
    curriculum.submitAssessment(goal.id, affirmedState, assessmentNote || undefined)
    setAssessmentNote('')
  }

  const prereqs = goal.prerequisites.map((id) => CURRICULUM_GOALS.find((g) => g.id === id)).filter(Boolean)
  const unlocks = curriculum.unlocksFor(goal.id)

  return (
    <Layout backTo="/curriculum">
      <div className="max-w-2xl mx-auto py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border/60 bg-surface-raised/70 text-3xl">{goal.icon}</span>
            <div className="flex-1 min-w-0">
              <h1 className="font-display text-3xl font-semibold text-text">{goal.title}</h1>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="text-xs text-text-muted">{track?.name}</span>
                <span className="text-text-muted">·</span>
                <span className="text-xs text-text-muted">{phase?.name}</span>
                <span className="text-text-muted">·</span>
                <span className="text-xs text-text-muted">Difficulty {goal.difficulty}/5</span>
                {goal.estimatedDays > 0 && (
                  <>
                    <span className="text-text-muted">·</span>
                    <span className="text-xs text-text-muted">~{goal.estimatedDays}d estimated</span>
                  </>
                )}
                <span className="text-text-muted">·</span>
                <span className="text-xs text-text-muted">
                  {goal.mastery.kind === 'score' && 'machine-verified'}
                  {goal.mastery.kind === 'self' && 'self-assessed'}
                  {goal.mastery.kind === 'mixed' && 'machine + self'}
                  {goal.mastery.kind === 'manual' && 'manual review'}
                </span>
              </div>
            </div>
            <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${meta.cls}`}>
              {meta.label}
            </span>
          </div>
          {goal.ongoing && (
            <p className="text-[11px] text-accent mt-2">
              This is an ongoing skill — it is revisited throughout your journey, not "completed" once.
            </p>
          )}
        </div>

        {/* Mastery progress */}
        {(info.status === 'in-progress' || info.status === 'assessment-ready' || info.status === 'mastered' || info.status === 'needs-revision') && (
          <div className="surface-card p-5 mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-text">Mastery Progress</p>
              <span className="text-sm font-bold text-accent">{progress.percent}%</span>
            </div>
            <div className="h-1.5 bg-surface-overlay rounded-full overflow-hidden ring-1 ring-inset ring-border/50 mb-3">
              <div
                className="h-full bg-gradient-to-r from-accent-dim to-accent rounded-full transition-all"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            {progress.details.length > 0 && (
              <div className="space-y-1">
                {progress.details.map((d, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <span className="text-text-muted">{d.label}</span>
                    <span className={d.met ? 'text-accent' : 'text-text-muted'}>
                      {d.met ? '✓' : `${d.current} / ${d.required}`}
                    </span>
                  </div>
                ))}
              </div>
            )}
            {progress.blockers.length > 0 && info.status !== 'mastered' && (
              <p className="text-[11px] text-text-muted mt-2">
                Remaining: {progress.blockers.slice(0, 4).join(' · ')}
              </p>
            )}
          </div>
        )}

        {/* What am I learning */}
        <Section title="What you're learning">
          <p className="text-sm text-text">{goal.objective}</p>
        </Section>

        <Section title="Why it matters">
          <p className="text-sm text-text-muted">{goal.why}</p>
        </Section>

        {goal.outcome && (
          <Section title="After mastery">
            <p className="text-sm text-text-muted">{goal.outcome}</p>
          </Section>
        )}

        {/* Prerequisites & unlocks */}
        {(prereqs.length > 0 || unlocks.length > 0) && (
          <Section title="Dependencies">
            {prereqs.length > 0 && (
              <div className="mb-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-1">Requires</p>
                <div className="flex flex-wrap gap-1.5">
                  {prereqs.map((p) => p && (
                    <Link
                      key={p.id}
                      to={`/curriculum/goal/${p.id}`}
                      className="rounded-lg border border-border-strong bg-surface-raised/70 px-3 py-1.5 text-xs text-text transition-colors hover:border-accent/40"
                    >
                      {p.icon} {p.title}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {unlocks.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-1">Unlocks</p>
                <div className="flex flex-wrap gap-1.5">
                  {unlocks.slice(0, 6).map((u) => (
                    <Link
                      key={u.id}
                      to={`/curriculum/goal/${u.id}`}
                      className="rounded-lg border border-border-strong bg-surface-raised/70 px-3 py-1.5 text-xs text-text-muted transition-colors hover:border-accent/40 hover:text-text"
                    >
                      {u.icon} {u.title}
                    </Link>
                  ))}
                  {unlocks.length > 6 && (
                    <span className="text-xs text-text-muted px-2 py-1">+{unlocks.length - 6} more</span>
                  )}
                </div>
              </div>
            )}
          </Section>
        )}

        {/* Instrument-aware fingering note */}
        {(() => {
          const involvesAltered =
            goal.targets.some((t) => (t.id ?? '').includes('komal') || (t.id ?? '').includes('teevra')) ||
            JSON.stringify(goal.content ?? {}).toLowerCase().includes('komal')
          if (!involvesAltered) return null
          const style = settings.fingeringStyle ?? 'unknown'
          const msg =
            style === 'half-hole'
              ? 'Half-hole technique: cover ~30–40% of the hole with the pad — slide, don\'t lift, for clean komal swaras.'
              : style === 'keyed'
                ? 'Keyed bansuri: use your key mechanism for altered notes — fingering differs from half-hole flutes.'
                : 'Komal swaras usually need half-holing on bamboo bansuris — confirm your instrument\'s technique with a teacher if unsure.'
          return (
            <div className="bg-accent/5 border border-accent/20 rounded-xl px-4 py-3 mb-6">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-accent mb-1">Fingering note</p>
              <p className="text-xs text-text-muted">{msg}</p>
            </div>
          )
        })()}

        {/* Baseline assessment link for Phase-0 audit goals */}
        {goal.phase === 'phase-0' && (
          <Link
            to="/assessment"
            className="flex items-center gap-3 bg-accent/5 border border-accent/25 rounded-xl px-4 py-3 mb-6 hover:border-accent/40 transition-colors group"
          >
            <span className="text-xl">🎙️</span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-text group-hover:text-accent transition-colors">Record a baseline attempt</p>
              <p className="text-[11px] text-text-muted">The assessment flow measures this skill automatically</p>
            </div>
            <span className="text-accent text-sm">→</span>
          </Link>
        )}

        {/* Practice targets */}
        {goal.targets.length > 0 && (
          <Section title="Practice">
            <div className="space-y-1.5">
              {goal.targets.map((t, i) => (
                <button
                  key={i}
                  onClick={() => handlePractice(t)}
                  className="flex w-full items-center justify-between rounded-xl border border-border bg-surface-raised/70 px-4 py-3 text-left transition-all duration-200 hover:border-accent/35 hover:bg-surface-overlay"
                >
                  <span className="text-sm text-text">{targetLabel(t)}</span>
                  <span className="text-xs text-accent">Practice →</span>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-text-muted mt-2">
              Sessions from these exercises count toward this goal's mastery evidence.
            </p>
          </Section>
        )}

        {/* Raga module content */}
        {goal.content && (goal.content.aroha || goal.content.thaat || goal.content.pakad) && (
          <Section title="Raga Module">
            <div className="surface-card p-5 space-y-4">
              {goal.content.thaat && (
                <div className="flex gap-3 text-sm">
                  <span className="text-text-muted w-20 shrink-0">Thaat</span>
                  <span className="text-text">{goal.content.thaat}</span>
                </div>
              )}
              {goal.content.jati && (
                <div className="flex gap-3 text-sm">
                  <span className="text-text-muted w-20 shrink-0">Jati</span>
                  <span className="text-text capitalize">{goal.content.jati}</span>
                </div>
              )}
              {goal.content.aroha && (
                <div className="flex gap-3 text-sm">
                  <span className="text-text-muted w-20 shrink-0">Aaroh</span>
                  <span className="text-text font-medium">{goal.content.aroha}</span>
                </div>
              )}
              {goal.content.avaroha && (
                <div className="flex gap-3 text-sm">
                  <span className="text-text-muted w-20 shrink-0">Avaroh</span>
                  <span className="text-text font-medium">{goal.content.avaroha}</span>
                </div>
              )}
              {(goal.content.vadi || goal.content.samvadi) && (
                <div className="flex gap-3 text-sm">
                  <span className="text-text-muted w-20 shrink-0">Vadi/Samvadi</span>
                  <span className="text-text">
                    {goal.content.vadi ?? '—'} / {goal.content.samvadi ?? '—'}
                  </span>
                </div>
              )}
              {goal.content.pakad && goal.content.pakad.length > 0 && (
                <div className="text-sm">
                  <p className="text-text-muted mb-1">Pakad</p>
                  <div className="flex flex-wrap gap-1.5">
                    {goal.content.pakad.map((p, i) => (
                      <span key={i} className="bg-accent/10 border border-accent/20 text-accent text-xs rounded-lg px-2 py-1">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {goal.content.importantPhrases && goal.content.importantPhrases.length > 0 && (
                <div className="text-sm">
                  <p className="text-text-muted mb-1">Important phrases</p>
                  <div className="flex flex-wrap gap-1.5">
                    {goal.content.importantPhrases.map((p, i) => (
                      <span key={i} className="bg-surface-overlay border border-border text-text text-xs rounded-lg px-2 py-1">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {goal.content.characteristicMovements && goal.content.characteristicMovements.length > 0 && (
                <div className="text-sm">
                  <p className="text-text-muted mb-1">Characteristic movements</p>
                  <ul className="list-disc list-inside text-text space-y-0.5">
                    {goal.content.characteristicMovements.map((m, i) => (
                      <li key={i}>{m}</li>
                    ))}
                  </ul>
                </div>
              )}
              {goal.content.notesToAvoid && goal.content.notesToAvoid.length > 0 && (
                <div className="text-sm">
                  <p className="text-text-muted mb-1">Avoid / handle carefully</p>
                  <ul className="list-disc list-inside text-text space-y-0.5">
                    {goal.content.notesToAvoid.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
              {goal.content.sourceNotes && goal.content.sourceNotes.length > 0 && (
                <div className="text-sm pt-2 border-t border-border">
                  <p className="text-text-muted mb-1">Sources & documented variations</p>
                  <ul className="list-disc list-inside text-text-muted space-y-0.5">
                    {goal.content.sourceNotes.map((n, i) => (
                      <li key={i}>{n}</li>
                    ))}
                  </ul>
                </div>
              )}
              {goal.content.piece && (
                <div className="text-sm pt-2 border-t border-border space-y-1.5">
                  <p className="text-text-muted">Piece</p>
                  <p className="text-text font-medium">{goal.content.piece.name}</p>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-text-muted">
                    {goal.content.piece.raga && <span>Raga: {goal.content.piece.raga}</span>}
                    {goal.content.piece.taal && <span>Taal: {goal.content.piece.taal}</span>}
                    {goal.content.piece.composerOrSource && <span>Source: {goal.content.piece.composerOrSource}</span>}
                  </div>
                  {goal.content.piece.sargam && goal.content.piece.sargam.length > 0 && (
                    <div className="bg-surface/60 border border-border/60 rounded-lg p-3 mt-1">
                      {goal.content.piece.sargam.map((line, i) => (
                        <p key={i} className="text-xs text-text font-mono">{line}</p>
                      ))}
                    </div>
                  )}
                  {goal.content.piece.status === 'awaiting-content' && (
                    <p className="text-[11px] text-warning">
                      ⚠ Notation not yet verified — learn this from a teacher or the cited source rather than guessing.
                    </p>
                  )}
                  {goal.content.piece.bansuriNotes && (
                    <p className="text-xs text-text-muted">Bansuri: {goal.content.piece.bansuriNotes}</p>
                  )}
                  {goal.content.piece.sourceUrl && (
                    <a href={goal.content.piece.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-accent hover:underline">
                      View source →
                    </a>
                  )}
                </div>
              )}
              {goal.content.listeningAssignment && (
                <div className="text-sm pt-2 border-t border-border">
                  <p className="text-text-muted mb-1">Listening assignment</p>
                  <p className="text-text">{goal.content.listeningAssignment}</p>
                </div>
              )}
            </div>
          </Section>
        )}

        {/* Correct performance */}
        {goal.mastery.correctPerformance && (
          <Section title="What correct sounds like">
            <p className="text-sm text-text-muted">{goal.mastery.correctPerformance}</p>
          </Section>
        )}

        {/* Common mistakes */}
        {goal.commonMistakes && goal.commonMistakes.length > 0 && (
          <Section title="Common mistakes">
            <ul className="list-disc list-inside text-sm text-text-muted space-y-1">
              {goal.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </Section>
        )}

        {goal.content?.tips && goal.content.tips.length > 0 && (
          <Section title="Tips">
            <ul className="list-disc list-inside text-sm text-text-muted space-y-1">
              {goal.content.tips.map((t, i) => <li key={i}>{t}</li>)}
            </ul>
          </Section>
        )}

        {/* Assessment */}
        <Section title="Assessment">
          <div className="surface-card p-5">
            {isSelfAssessed && rubric.length > 0 ? (
              <>
                <p className="text-sm text-text-muted mb-3">
                  Self-assessment — confirm each item honestly. Machine metrics can't judge
                  musicality; your ear is the instrument here.
                </p>
                <div className="space-y-2 mb-3">
                  {rubric.map((item, i) => (
                    <label key={i} className="flex items-start gap-3 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={affirmedState[i]}
                        onChange={(e) => {
                          const next = [...affirmedState]
                          next[i] = e.target.checked
                          setAffirmed(next)
                        }}
                        className="mt-0.5 accent-accent"
                      />
                      <span className="text-text">{item}</span>
                    </label>
                  ))}
                </div>
                <textarea
                  value={assessmentNote}
                  onChange={(e) => setAssessmentNote(e.target.value)}
                  placeholder="Notes (optional) — what felt easy/hard?"
                  className="w-full bg-surface border border-border rounded-lg px-3 py-2 text-sm text-text placeholder:text-text-muted mb-3 resize-none"
                  rows={2}
                />
                <button
                  onClick={handleSubmitAssessment}
                  className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-surface transition-colors hover:bg-accent-soft"
                >
                  Submit Self-Assessment
                </button>
                {gp.selfAssessments.length > 0 && (
                  <p className="text-[10px] text-text-muted mt-2">
                    {gp.selfAssessments.length} assessment{gp.selfAssessments.length > 1 ? 's' : ''} submitted
                    {gp.selfAssessments[gp.selfAssessments.length - 1].date &&
                      ` · last: ${gp.selfAssessments[gp.selfAssessments.length - 1].date}`}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-text-muted">
                This goal is assessed through practice sessions — complete the exercises above
                and the mastery metrics will update automatically.
              </p>
            )}

            {/* Manual override */}
            <div className="mt-4 pt-3 border-t border-border">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-text-muted mb-2">
                Manual override
              </p>
              <p className="text-[11px] text-text-muted mb-2">
                If you have mastered this outside the app, you can mark it manually. This is
                recorded separately from demonstrated mastery.
              </p>
              <div className="flex gap-2">
                {!gp.manualMastered ? (
                  <button
                    onClick={() => curriculum.setManualMastery(goal.id, true)}
                    className="px-3 py-1.5 rounded-lg border border-accent/30 text-accent text-xs font-medium hover:bg-accent/10 transition-colors"
                  >
                    Mark as mastered
                  </button>
                ) : (
                  <button
                    onClick={() => curriculum.setManualMastery(goal.id, false)}
                    className="px-3 py-1.5 rounded-lg border border-border text-text-muted text-xs font-medium hover:border-danger/40 hover:text-danger transition-colors"
                  >
                    Remove manual mastery
                  </button>
                )}
                {info.status === 'mastered' && !goal.ongoing && (
                  <button
                    onClick={() => curriculum.toggleRevision(goal.id)}
                    className="px-3 py-1.5 rounded-lg border border-border text-text-muted text-xs font-medium hover:border-warning/40 hover:text-warning transition-colors"
                  >
                    {gp.revisionFlagged ? 'Clear revision flag' : 'Flag for revision'}
                  </button>
                )}
                <button
                  onClick={() => curriculum.toggleArchive(goal.id)}
                  className="px-3 py-1.5 rounded-lg border border-border text-text-muted text-xs font-medium hover:border-danger/40 hover:text-danger transition-colors ml-auto"
                >
                  {info.status === 'archived' ? 'Unarchive' : 'Archive'}
                </button>
              </div>
              {gp.manualMastered && (
                <p className="text-[10px] text-accent mt-2">
                  ✓ Manually marked as mastered on {gp.manualMasteredDate}
                </p>
              )}
            </div>
          </div>
        </Section>

        {/* Stats */}
        {gp.sessions > 0 && (
          <Section title="Practice evidence">
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-surface-raised border border-border rounded-lg p-3">
                <p className="text-lg font-bold text-accent">{gp.sessions}</p>
                <p className="text-[10px] text-text-muted">sessions</p>
              </div>
              <div className="bg-surface-raised border border-border rounded-lg p-3">
                <p className="text-lg font-bold text-accent">{new Set(gp.dates).size}</p>
                <p className="text-[10px] text-text-muted">days</p>
              </div>
              <div className="bg-surface-raised border border-border rounded-lg p-3">
                <p className="text-lg font-bold text-accent">{gp.bestScore > 0 ? `${Math.round(gp.bestScore)}%` : '—'}</p>
                <p className="text-[10px] text-text-muted">best score</p>
              </div>
            </div>
          </Section>
        )}
      </div>
    </Layout>
  )
}
