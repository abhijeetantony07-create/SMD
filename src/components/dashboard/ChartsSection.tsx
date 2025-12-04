import { format } from 'date-fns'
import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell } from 'recharts'
import { MileagePoint, CostBreakdown } from '../../types/tracker'
import { Card } from '../ui/Card'

const pieColors = ['#4f46e5', '#0ea5e9', '#f97316']

interface ChartsSectionProps {
  mileageTrend: MileagePoint[]
  costBreakdown: CostBreakdown
}

export const ChartsSection = ({ mileageTrend, costBreakdown }: ChartsSectionProps) => {
  const trendData = mileageTrend.slice(-10).map((point) => ({
    label: format(new Date(point.date), 'MMM d'),
    mileage: point.mileage,
    distance: point.distance,
  }))

  const costData = [
    { name: 'Fuel', value: costBreakdown.fuel },
    { name: 'Maintenance', value: costBreakdown.maintenance },
    { name: 'Other', value: costBreakdown.other },
  ].filter((slice) => slice.value > 0)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card title="Mileage trend (Full Tank)" padding="lg">
        <div className="h-80">
          {trendData.length === 0 ? (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">Log at least two full tanks to see mileage.</div>
          ) : (
            <ResponsiveContainer>
              <LineChart data={trendData} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis unit=" km/L" tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value: number) => `${value.toFixed(2)} km/L`} />
                <Line type="monotone" dataKey="mileage" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>
      <Card title="Cost breakdown" padding="lg">
        <div className="flex h-80 flex-col items-center justify-center gap-6">
          {costData.length === 0 ? (
            <p className="text-sm text-slate-500">Add fuel or expense logs to unlock cost analytics.</p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Tooltip formatter={(value: number) => `₹${value.toFixed(0)}`} />
                <Pie data={costData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={4}>
                  {costData.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index % pieColors.length]} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          )}
          <ul className="w-full space-y-2 text-sm">
            {costData.map((slice) => (
              <li key={slice.name} className="flex items-center justify-between rounded-xl border border-slate-100 px-3 py-2">
                <span className="font-medium text-slate-700">{slice.name}</span>
                <span className="text-slate-500">₹{slice.value.toFixed(0)}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  )
}
