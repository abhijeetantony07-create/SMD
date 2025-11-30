import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'

interface Props {
  todaySummary: {
    cigarettes: number
    waterMl: number
    gymMinutes: number
    gymStatus: boolean
    todosCreated: number
    todosCompleted: number
    happyCount: number
    avgMood: number
  }
}

const formatLitres = (ml: number) => `${(ml / 1000).toFixed(1)} L`

export const SummaryCards = ({ todaySummary }: Props) => {
  const cards = [
    {
      label: 'Cigarettes today',
      value: todaySummary.cigarettes,
      helper: todaySummary.cigarettes === 0 ? 'Perfect streak!' : 'Keep reducing',
      accent: 'bg-rose-50 text-rose-600',
    },
    {
      label: 'Water intake',
      value: formatLitres(todaySummary.waterMl),
      helper: todaySummary.waterMl >= 2000 ? 'Goal reached' : 'Drink more water',
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Gym minutes',
      value: todaySummary.gymMinutes,
      helper: todaySummary.gymStatus ? 'You went today' : 'Schedule a sweat',
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Tasks done',
      value: `${todaySummary.todosCompleted}/${todaySummary.todosCreated}`,
      helper: 'Keep momentum',
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      label: 'Happy moments',
      value: todaySummary.happyCount,
      helper: todaySummary.avgMood ? `Mood ${todaySummary.avgMood.toFixed(1)}/5` : 'Add a happy moment',
      accent: 'bg-indigo-50 text-indigo-600',
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <Card key={card.label} className="bg-gradient-to-b from-white to-slate-50">
          <Badge className={card.accent}>{card.label}</Badge>
          <p className="text-3xl font-bold text-slate-900">{card.value}</p>
          <p className="text-sm text-slate-500">{card.helper}</p>
        </Card>
      ))}
    </div>
  )
}
