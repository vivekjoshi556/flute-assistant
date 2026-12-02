import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useApp } from '../context/AppContext'

export function Layout({
  children,
  title,
  backTo = '/',
  onBack,
  showMicHint = false,
}: {
  children: ReactNode
  title?: string
  backTo?: string
  onBack?: () => void
  showMicHint?: boolean
}) {
  const { settings, updateSettings } = useApp()
  const isVoiceNavEnabled = settings.voiceNavigationEnabled ?? false

  const toggleVoiceNav = () => {
    updateSettings({ voiceNavigationEnabled: !isVoiceNavEnabled })
  }

  return (
    <div className="min-h-dvh flex flex-col max-w-6xl mx-auto px-4 sm:px-6 py-6">
      <header className="flex items-center justify-between mb-8">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="group flex items-center gap-1.5 text-text-muted hover:text-accent text-sm transition-colors w-24 text-left"
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            Back
          </button>
        ) : (
          <Link
            to={backTo}
            className="group flex items-center gap-1.5 text-text-muted hover:text-accent text-sm transition-colors w-24 text-left"
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-0.5">←</span>
            Back
          </Link>
        )}

        {title ? (
          <h1 className="font-display text-2xl font-semibold tracking-wide text-text text-center flex-1">
            {title}
          </h1>
        ) : (
          <Link
            to="/"
            className="font-display text-xl font-semibold tracking-wide text-text/90 hover:text-accent transition-colors flex-1 text-center"
          >
            bansuri<span className="text-accent">.</span>
          </Link>
        )}

        <div className="w-24 flex justify-end">
          <button
            type="button"
            onClick={toggleVoiceNav}
            title={isVoiceNavEnabled ? "Disable Bansuri Navigation" : "Enable Bansuri Navigation"}
            aria-pressed={isVoiceNavEnabled}
            className={`relative p-2.5 rounded-full border transition-all duration-200 flex items-center justify-center ${
              isVoiceNavEnabled
                ? 'bg-accent/15 border-accent/50 text-accent shadow-[0_0_14px_rgba(212,175,55,0.25)]'
                : 'bg-surface-raised/60 border-border-strong text-text-muted hover:text-text hover:border-accent/30'
            }`}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="2" width="6" height="12" rx="3" />
              <path d="M5 10a7 7 0 0 0 14 0" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
            {isVoiceNavEnabled && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-accent rounded-full border border-surface shadow-[0_0_6px_var(--color-accent)] animate-pulse" />
            )}
          </button>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {showMicHint && (
        <footer className="mt-8 text-center text-xs text-text-faint">
          Allow microphone access for real-time pitch detection
        </footer>
      )}
    </div>
  )
}

export function Card({
  to,
  title,
  description,
  icon,
  noteHint,
  isActive = false,
  progress = 0,
}: {
  to: string
  title: string
  description: string
  icon: string
  noteHint?: string
  isActive?: boolean
  progress?: number
}) {
  return (
    <Link
      to={to}
      className={`group relative block rounded-2xl border p-6 transition-all duration-300 overflow-hidden ${
        isActive
          ? 'border-accent/50 bg-accent/[0.07] shadow-[0_0_20px_rgba(212,175,55,0.12)]'
          : 'border-border bg-surface-raised/70 hover:border-accent/35 hover:bg-surface-overlay hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.35)]'
      }`}
    >
      {/* top hairline highlight on hover */}
      <span
        className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent transition-opacity duration-300 ${
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        }`}
      />
      {noteHint && (
        <span className={`absolute top-4 right-4 text-[10px] font-extrabold tracking-wider border px-2 py-0.5 rounded-md font-mono uppercase shadow-sm transition-colors ${
          isActive
            ? 'bg-accent text-surface border-accent'
            : 'bg-accent/10 text-accent border-accent/25'
        }`}>
          {noteHint}
        </span>
      )}
      <span className="text-3xl mb-4 block">{icon}</span>
      <h2 className="font-display text-xl font-semibold text-text group-hover:text-accent transition-colors">
        {title}
      </h2>
      <p className="text-sm text-text-muted mt-1.5 leading-relaxed">{description}</p>
      {isActive && progress > 0 && (
        <div
          className="absolute bottom-0 left-0 h-1 bg-accent transition-all duration-75 ease-out shadow-[0_0_8px_var(--color-accent)]"
          style={{ width: `${progress}%` }}
        />
      )}
    </Link>
  )
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="surface-card px-5 py-4 text-center">
      <p className="font-display text-3xl font-semibold text-accent leading-none">{value}</p>
      <p className="label-caps mt-2">{label}</p>
    </div>
  )
}

export function MicButton({
  isListening,
  onClick,
  error,
}: {
  isListening: boolean
  onClick: () => void
  error: string | null
}) {
  return (
    <div className="text-center">
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold transition-all duration-200 ${
          isListening
            ? 'bg-danger/15 text-danger border border-danger/40 hover:bg-danger/25'
            : 'bg-accent text-surface hover:bg-accent-soft shadow-[0_0_20px_rgba(212,175,55,0.2)]'
        }`}
      >
        {isListening ? (
          <>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-danger opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-danger" />
            </span>
            Stop Microphone
          </>
        ) : (
          'Start Microphone'
        )}
      </button>
      {error && <p className="text-danger text-sm mt-3">{error}</p>}
    </div>
  )
}
