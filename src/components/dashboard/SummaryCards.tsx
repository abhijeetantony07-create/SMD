import { format } from 'date-fns'
import { LifetimeTotals, FuelLog } from '../../types/tracker'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'

interface SummaryCardsProps {
  totals: LifetimeTotals | null
  vehicleName: string
  lastFill?: FuelLog | null
}

export const SummaryCards = ({ totals, vehicleName, lastFill }: SummaryCardsProps) => {
  if (!totals) return null

  const cards = [
    {
      label: 'Avg mileage',
      value: `${totals.avgMileage.toFixed(2)} km/L`,
      helper: 'Full tank method',
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Cost per km',
      value: totals.costPerKm ? `₹${totals.costPerKm.toFixed(2)}` : '—',
      helper: 'Fuel + expenses',
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Distance covered',
      value: `${totals.totalDistanceKm.toFixed(1)} km`,
      helper: vehicleName,
      accent: 'bg-slate-100 text-slate-700',
    },
    {
      label: 'Fuel consumed',
      value: `${totals.totalFuelL.toFixed(1)} L`,
      helper: 'Lifetime',
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      label: 'Total expense',
      value: `₹${totals.totalExpense.toFixed(0)}`,
      helper: 'Fuel + maintenance',
      accent: 'bg-amber-50 text-amber-600',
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
      {lastFill && (
        <Card className="md:col-span-2 xl:col-span-5 bg-gradient-to-r from-indigo-600 to-slate-900 text-white">
          <p className="text-xs uppercase tracking-[0.25em] text-white/70">Last fill-up</p>
          <p className="text-2xl font-semibold">{format(new Date(lastFill.fill_date), 'MMM d, yyyy')}</p>
          <p className="text-sm text-white/70">
            Odometer {lastFill.odometer.toLocaleString()} km · {lastFill.fuel_quantity_l.toFixed(2)} L · ₹{lastFill.total_price.toFixed(0)}
          </p>
        </Card>
      )}
    </div>
  )
}
