import { ORNAMENT_LEGEND } from '../music/notation'

/** Legend for ornament/rest marks — the basics (octave dots, (k), (t), ~)
 *  are assumed known and intentionally left out. */
export function NotationLegend() {
  return (
    <div className="rounded-xl border border-border bg-surface-raised p-4">
      <h3 className="text-xs font-medium uppercase tracking-wider text-text-muted mb-3">
        Notation Guide
      </h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
        {ORNAMENT_LEGEND.map((entry) => (
          <div key={entry.mark} className="flex items-baseline gap-2.5">
            <span className="font-mono text-sm font-bold text-accent w-8 shrink-0">
              {entry.mark}
            </span>
            <span className="text-xs text-text-muted leading-snug">
              {entry.meaning}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
