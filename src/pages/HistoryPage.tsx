import { subDays, startOfDay, endOfDay } from 'date-fns'
import { useTrackerData } from '../hooks/useTrackerData'
import { useAuth } from '../context/AuthContext'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ChartsSection } from '../components/dashboard/ChartsSection'
import { Spinner } from '../components/feedback/Spinner'

const rangePresets = [
  { label: '7d', value: 7 },
  { label: '14d', value: 14 },
  { label: '30d', value: 30 },
  { label: '90d', value: 90 },
]

export const HistoryPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const tracker = useTrackerData(userId ?? undefined)

  if (!userId) return null

  const setPreset = (days: number) => {
    tracker.setRange({ start: startOfDay(subDays(new Date(), days - 1)), end: endOfDay(new Date()) })
  }

  const totals = tracker.chartSeries.reduce(
    (acc, point) => {
      acc.cigs += point.cigarettes
      acc.water += point.water
      acc.gym += point.gymMinutes
      acc.todosCompleted += point.todosCompleted
      acc.happy += point.happyCount
      acc.days += 1
      acc.avgMood += point.moodAvg
      return acc
    },
    { cigs: 0, water: 0, gym: 0, todosCompleted: 0, happy: 0, avgMood: 0, days: 0 },
  )

  const highlightCards = [
    { label: 'Total cigarettes', value: totals.cigs },
    { label: 'Water consumed', value: `${(totals.water / 1000).toFixed(1)} L` },
    { label: 'Workout minutes', value: totals.gym },
    { label: 'Tasks completed', value: totals.todosCompleted },
    { label: 'Happy moments', value: totals.happy },
    { label: 'Avg mood', value: totals.days ? (totals.avgMood / totals.days).toFixed(1) : '0' },
  ]

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">History & analytics</h1>
          <p className="text-sm text-slate-500">Choose a range to compare habits across weeks and months.</p>
        </div>
        <div className="ml-auto flex gap-2">
          {rangePresets.map((preset) => (
            <Button key={preset.value} variant="secondary" onClick={() => setPreset(preset.value)}>
              {preset.label}
            </Button>
          ))}
        </div>
      </div>

      <Card title="Custom range">
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex flex-col text-slate-600">
            Start
            <input
              type="date"
              className="rounded-xl border border-slate-200 px-3 py-2"
              value={tracker.range.start.toISOString().slice(0, 10)}
              onChange={(event) =>
                tracker.setRange((prev) => ({ ...prev, start: startOfDay(new Date(event.target.value)) }))
              }
            />
          </label>
          <label className="flex flex-col text-slate-600">
            End
            <input
              type="date"
              className="rounded-xl border border-slate-200 px-3 py-2"
              value={tracker.range.end.toISOString().slice(0, 10)}
              onChange={(event) =>
                tracker.setRange((prev) => ({ ...prev, end: endOfDay(new Date(event.target.value)) }))
              }
            />
          </label>
        </div>
      </Card>

      {tracker.loading ? (
        <Card>
          <Spinner label="Loading analytics" />
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            {highlightCards.map((card) => (
              <Card key={card.label}>
                <p className="text-sm text-slate-500">{card.label}</p>
                <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
              </Card>
            ))}
          </div>
          <ChartsSection chartSeries={tracker.chartSeries} />
        </>
      )}
    </div>
  )
}
