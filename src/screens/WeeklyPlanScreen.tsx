import { Layout } from '../components/Layout'
import { useApp } from '../context/AppContext'
import { generateWeeklyPlan, planSummary } from '../curriculum/planner'
import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { targetPath, targetNavState } from '../music/course'
import { getGoalById } from '../curriculum/index'
import type { PlanItem } from '../curriculum/planner'

const KIND_META: Record<PlanItem['kind'], { icon: string; label: string; cls: string }> = {
  warmup: { icon: '☀️', label: 'Warm-up', cls: 'text-accent' },
  focus: { icon: '🎯', label: 'Focus', cls: 'text-accent' },
  review: { icon: '🔄', label: 'Review', cls: 'text-warning' },
  listening: { icon: '👂', label: 'Listening', cls: 'text-[#8fb3d9]' },
  rest: { icon: '😴', label: 'Rest', cls: 'text-text-muted' },
}

export function WeeklyPlanScreen() {
  const { curriculum } = useApp()
  const navigate = useNavigate()

  const plan = useMemo(() => generateWeeklyPlan(curriculum.state), [curriculum.state])
  const summary = planSummary(plan)
  const { minutesPerDay, practiceDaysPerWeek } = curriculum.state

  const goToItem = (item: PlanItem) => {
    if (!item.goalId) return
    const goal = getGoalById(item.goalId)
    if (!goal) {
      navigate(item.path)
      return
    }
    const primary = goal.targets[0]
    if (primary && item.kind !== 'listening') {
      navigate(targetPath(primary), { state: { ...targetNavState(primary), from: '/curriculum/plan' } })
    } else {
      navigate(`/curriculum/goal/${goal.id}`)
    }
  }

  return (
    <Layout backTo="/curriculum">
      <div className="max-w-2xl mx-auto py-6">
        <div className="mb-8 animate-fade-up">
          <p className="label-caps mb-2">Curriculum</p>
          <h1 className="font-display text-4xl font-semibold text-text">Weekly Practice Plan</h1>
          <p className="text-sm text-text-muted mt-2 max-w-xl">
            Generated from your current curriculum position. This is a suggestion — adjust
            freely based on how the week actually goes.
          </p>
        </div>

        {/* Settings */}
        <div className="surface-card p-6 mb-8 animate-fade-up" style={{ animationDelay: '60ms' }}>
          <p className="label-caps mb-4">
            Your availability
          </p>
          <div className="flex gap-6 flex-wrap">
            <div>
              <label className="text-xs text-text-muted block mb-1">Minutes per day</label>
              <select
                value={minutesPerDay}
                onChange={(e) => curriculum.updatePlannerSettings({ minutesPerDay: Number(e.target.value) })}
                className="bg-surface border border-border rounded-lg px-3 py-1.5 text-sm text-text"
              >
                {[15, 20, 30, 45, 60, 90].map((m) => (
                  <option key={m} value={m}>{m} min</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-text-muted block mb-1">Days per week</label>
              <select
                value={practiceDaysPerWeek}
                onChange={(e) => curriculum.updatePlannerSettings({ practiceDaysPerWeek: Number(e.target.value) })}
                className="bg-surface border border-border rounded-lg px-3 py-1.5 text-sm text-text"
              >
                {[3, 4, 5, 6, 7].map((d) => (
                  <option key={d} value={d}>{d} days</option>
                ))}
              </select>
            </div>
          </div>
          <p className="text-[10px] text-text-muted mt-3">
            {summary.practiceDays} practice days · ~{summary.totalMinutes} min/week ·{' '}
            {summary.focusCount} focus sessions · {summary.reviewCount} reviews
          </p>
        </div>

        {/* Days */}
        <div className="space-y-4">
          {plan.map((day) => (
            <div
              key={day.day}
              className={`rounded-2xl border p-5 transition-colors ${
                day.isRestDay ? 'border-border/50 bg-surface-raised/40' : 'border-border bg-surface-raised/70'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold text-text">{day.label}</p>
                  {!day.isRestDay && (
                    <p className="text-[10px] text-text-muted">{day.totalMinutes} min planned</p>
                  )}
                </div>
                {day.isRestDay && <span className="text-lg">😴</span>}
              </div>

              {day.isRestDay ? (
                <p className="text-sm text-text-muted">
                  {day.items[0]?.note}
                </p>
              ) : (
                <div className="space-y-2">
                  {day.items.map((item, i) => {
                    const meta = KIND_META[item.kind]
                    return (
                      <button
                        key={i}
                        onClick={() => goToItem(item)}
                        className="w-full flex items-center gap-3 bg-surface/60 border border-border/60 rounded-lg px-3 py-2.5 hover:border-accent/40 transition-colors text-left"
                      >
                        <span className="text-base shrink-0">{meta.icon}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-text truncate">{item.title}</p>
                          {item.note && (
                            <p className="text-[10px] text-text-muted truncate">{item.note}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[9px] font-semibold uppercase tracking-wider ${meta.cls}`}>
                            {meta.label}
                          </span>
                          <span className="text-xs text-text-muted">{item.minutes}m</span>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-text-muted mt-8">
          The plan adapts as you progress — mastered goals free up space for new ones,
          and struggling goals stay in rotation until they're solid.
        </p>
      </div>
    </Layout>
  )
}
