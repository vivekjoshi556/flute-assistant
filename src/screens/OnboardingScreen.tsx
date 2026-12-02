import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FLUTE_KEYS, BANSURI_TYPES, type FluteKey, type BansuriType } from '../types'
import { useApp } from '../context/AppContext'

type Step = 'key' | 'type' | 'fingering' | 'practice'

const STEP_LABELS: Record<Step, string> = {
  key: 'Flute key',
  type: 'Size',
  fingering: 'Fingering',
  practice: 'Practice time',
}

export function OnboardingScreen() {
  const { updateSettings, curriculum } = useApp()
  const navigate = useNavigate()
  const [step, setStep] = useState<Step>('key')
  const [selectedKey, setSelectedKey] = useState<FluteKey | null>(null)
  const [selectedType, setSelectedType] = useState<BansuriType | null>(null)
  const [fingering, setFingering] = useState<'half-hole' | 'keyed' | 'unknown' | null>(null)
  const [minutes, setMinutes] = useState(30)
  const [days, setDays] = useState(5)

  const steps: Step[] = ['key', 'type', 'fingering', 'practice']
  const stepIndex = steps.indexOf(step)

  const selectKey = (key: FluteKey) => {
    setSelectedKey(key)
    setStep('type')
  }

  const selectType = (bansuriType: BansuriType) => {
    setSelectedType(bansuriType)
    const info = BANSURI_TYPES.find((b) => b.type === bansuriType)
    updateSettings({
      fluteKey: selectedKey ?? 'C',
      bansuriType,
      baseOctave: info?.baseOctave ?? 5,
    })
    setStep('fingering')
  }

  const finish = () => {
    updateSettings({
      onboardingComplete: true,
      fingeringStyle: fingering ?? 'unknown',
    })
    curriculum.updatePlannerSettings({ minutesPerDay: minutes, practiceDaysPerWeek: days })
    navigate('/')
  }

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-4 py-12">
      {/* Ambient glow */}
      <div className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-accent/[0.07] blur-3xl" />

      <div className="relative w-full max-w-xl animate-rise-in">
        {/* Brand */}
        <div className="text-center mb-12">
          <p className="label-caps mb-5 flex items-center justify-center gap-3">
            <span className="inline-block h-px w-10 bg-accent/50" />
            bansuri<span className="text-accent">.</span>riyaz
            <span className="inline-block h-px w-10 bg-accent/50" />
          </p>
          <h1 className="font-display text-5xl font-semibold leading-tight text-text sm:text-6xl">
            Find your <span className="italic text-accent">sa</span>
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-text-muted">
            Real-time pitch feedback for bansuri — gentle enough for your first note,
            deep enough for a lifetime of riyaz.
          </p>
        </div>

        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-center gap-3">
          {steps.map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold transition-all duration-300 ${
                  step === s
                    ? 'border-accent bg-accent/15 text-accent'
                    : i < stepIndex
                      ? 'border-accent/50 bg-accent/10 text-accent/70'
                      : 'border-border-strong text-text-faint'
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`hidden text-[11px] font-medium uppercase tracking-wider transition-colors sm:inline ${
                  step === s ? 'text-text' : 'text-text-faint'
                }`}
              >
                {STEP_LABELS[s]}
              </span>
              {i < steps.length - 1 && <span className="mx-1 h-px w-6 bg-border-strong" />}
            </div>
          ))}
        </div>

        <div className="surface-card animate-fade-up p-6 sm:p-8">
          {step === 'key' && (
            <div>
              <h2 className="font-display text-2xl font-semibold text-text text-center">
                What key is your bansuri?
              </h2>
              <p className="mt-2 text-center text-sm text-text-muted">
                Check the label on your flute — most beginners start with C Natural.
              </p>
              <div className="mt-8 grid grid-cols-4 gap-2.5 sm:grid-cols-6">
                {FLUTE_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => selectKey(key)}
                    className="rounded-xl border border-border-strong bg-surface/60 py-3.5 font-mono text-sm font-semibold text-text transition-all duration-200 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/[0.08] hover:text-accent hover:shadow-[0_6px_20px_rgba(0,0,0,0.3)]"
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'type' && (
            <div>
              <button
                type="button"
                onClick={() => setStep('key')}
                className="mb-5 flex items-center gap-1.5 text-sm text-text-muted transition-colors hover:text-accent"
              >
                <span>←</span> Back
                {selectedKey && <span className="font-mono text-accent/80">· {selectedKey}</span>}
              </button>
              <h2 className="font-display text-2xl font-semibold text-text text-center">
                What size is your bansuri?
              </h2>
              <p className="mt-2 text-center text-sm text-text-muted">
                This sets the correct octave so the app matches your flute's actual pitch.
              </p>
              <div className="mt-8 grid gap-3">
                {BANSURI_TYPES.map((b) => (
                  <button
                    key={b.type}
                    type="button"
                    onClick={() => selectType(b.type)}
                    className={`group rounded-2xl border p-5 text-left transition-all duration-200 ${
                      b.type === 'middle'
                        ? 'border-accent/40 bg-accent/[0.07] hover:border-accent/60 hover:bg-accent/[0.11]'
                        : 'border-border-strong bg-surface/60 hover:-translate-y-0.5 hover:border-accent/40 hover:bg-surface-overlay'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-lg font-semibold text-text group-hover:text-accent transition-colors">
                        {b.label}
                      </span>
                      {b.type === 'middle' && (
                        <span className="rounded-full border border-accent/40 bg-accent/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent">
                          Recommended
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-text-muted">{b.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'fingering' && (
            <div>
              <button
                type="button"
                onClick={() => setStep('type')}
                className="mb-5 flex items-center gap-1.5 text-sm text-text-muted transition-colors hover:text-accent"
              >
                <span>←</span> Back
              </button>
              <h2 className="font-display text-2xl font-semibold text-text text-center">
                How does your bansuri make komal swaras?
              </h2>
              <p className="mt-2 text-center text-sm text-text-muted">
                This affects fingering guidance for flat notes. If unsure, pick "Not sure" —
                you can change it later.
              </p>
              <div className="mt-8 grid gap-3">
                {(
                  [
                    {
                      id: 'half-hole' as const,
                      title: 'Half-hole (standard bamboo bansuri)',
                      desc: 'You partially uncover finger holes to flatten Re, Ga, Dha, Ni. Most traditional bansuris work this way.',
                    },
                    {
                      id: 'keyed' as const,
                      title: 'Keyed / modern bansuri',
                      desc: 'Your flute has small keys or a different mechanism for altered notes.',
                    },
                    {
                      id: 'unknown' as const,
                      title: 'Not sure yet',
                      desc: 'I am still learning how my instrument produces komal swaras.',
                    },
                  ]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFingering(opt.id)
                      setStep('practice')
                    }}
                    className={`rounded-2xl border p-5 text-left transition-all duration-200 ${
                      fingering === opt.id
                        ? 'border-accent/60 bg-accent/[0.09]'
                        : 'border-border-strong bg-surface/60 hover:border-accent/40 hover:bg-surface-overlay'
                    }`}
                  >
                    <p className="font-display text-lg font-semibold text-text">{opt.title}</p>
                    <p className="mt-1 text-sm text-text-muted">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'practice' && (
            <div>
              <button
                type="button"
                onClick={() => setStep('fingering')}
                className="mb-5 flex items-center gap-1.5 text-sm text-text-muted transition-colors hover:text-accent"
              >
                <span>←</span> Back
              </button>
              <h2 className="font-display text-2xl font-semibold text-text text-center">
                How much can you practice?
              </h2>
              <p className="mt-2 text-center text-sm text-text-muted">
                Your weekly plan adapts to this — be honest, not ambitious.
              </p>

              <div className="mt-8">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Minutes per day
                </p>
                <div className="grid grid-cols-6 gap-2">
                  {[15, 20, 30, 45, 60, 90].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setMinutes(m)}
                      className={`rounded-xl border py-3 text-sm font-semibold transition-colors ${
                        minutes === m
                          ? 'border-accent bg-accent/15 text-accent'
                          : 'border-border-strong bg-surface/60 text-text hover:border-accent/40'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-2">
                  Days per week
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {[3, 4, 5, 6, 7].map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDays(d)}
                      className={`rounded-xl border py-3 text-sm font-semibold transition-colors ${
                        days === d
                          ? 'border-accent bg-accent/15 text-accent'
                          : 'border-border-strong bg-surface/60 text-text hover:border-accent/40'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={finish}
                className="mt-8 w-full rounded-xl bg-accent py-3.5 font-semibold text-surface transition-colors hover:bg-accent-soft"
              >
                Begin my learning path →
              </button>
              <p className="mt-3 text-center text-[11px] text-text-faint">
                {selectedKey} · {selectedType ?? 'middle'} · {minutes} min × {days} days/week
              </p>
            </div>
          )}
        </div>

        <p className="mt-8 text-center text-xs text-text-faint">
          You can change your flute anytime via “Change flute” on the home screen.
        </p>
      </div>
    </div>
  )
}
