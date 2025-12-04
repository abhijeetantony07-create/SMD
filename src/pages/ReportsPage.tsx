import { useEffect, useMemo, useState } from 'react'
import { endOfDay, format, startOfDay, subDays, eachDayOfInterval } from 'date-fns'
import { ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, BarChart, Bar, Legend } from 'recharts'
import { useAuth } from '../context/AuthContext'
import { useVehicles } from '../hooks/useVehicles'
import { useVehicleData } from '../hooks/useVehicleData'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Spinner } from '../components/feedback/Spinner'

const presetOptions = [7, 30, 60, 90, 180]

export const ReportsPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const vehicleQuery = useVehicles(userId ?? undefined)
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const vehicleData = useVehicleData(userId ?? undefined, selectedVehicleId ?? undefined)

  useEffect(() => {
    if (!selectedVehicleId && vehicleQuery.vehicles.length) {
      setSelectedVehicleId(vehicleQuery.vehicles[0].id)
    }
  }, [selectedVehicleId, vehicleQuery.vehicles])

  const rangeCostBreakdown = useMemo(() => {
    const fuel = vehicleData.rangeFuelLogs.reduce((acc, log) => acc + log.total_price, 0)
    const maintenance = vehicleData.rangeExpenses
      .filter((expense) => expense.category === 'maintenance')
      .reduce((acc, expense) => acc + expense.cost, 0)
    const other = vehicleData.rangeExpenses
      .filter((expense) => expense.category !== 'maintenance')
      .reduce((acc, expense) => acc + expense.cost, 0)
    return { fuel, maintenance, other }
  }, [vehicleData.rangeExpenses, vehicleData.rangeFuelLogs])

  const spendingSeries = useMemo(() => {
    if (!vehicleData.range.start || !vehicleData.range.end) return []
    const days = eachDayOfInterval({ start: vehicleData.range.start, end: vehicleData.range.end })
    const base = days.map((day) => ({ dateKey: format(day, 'yyyy-MM-dd'), label: format(day, 'MMM d'), fuel: 0, expense: 0 }))
    const map = Object.fromEntries(base.map((entry) => [entry.dateKey, entry]))
    vehicleData.rangeFuelLogs.forEach((log) => {
      const key = format(new Date(log.fill_date), 'yyyy-MM-dd')
      if (map[key]) map[key].fuel += log.total_price
    })
    vehicleData.rangeExpenses.forEach((expense) => {
      const key = format(new Date(expense.expense_date), 'yyyy-MM-dd')
      if (map[key]) map[key].expense += expense.cost
    })
    return Object.values(map)
  }, [vehicleData.range, vehicleData.rangeFuelLogs, vehicleData.rangeExpenses])

  const handlePreset = (days: number) => {
    vehicleData.setRange({ start: startOfDay(subDays(new Date(), days - 1)), end: endOfDay(new Date()) })
  }

  if (!userId) return null

  const loading = vehicleQuery.loading || vehicleData.loading

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Reports & analytics</h1>
          <p className="text-sm text-slate-500">Compare mileage, spending, and efficiency across any period.</p>
        </div>
        {vehicleQuery.vehicles.length > 0 && (
          <div className="ml-auto flex flex-wrap items-center gap-3">
            <select
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={selectedVehicleId ?? ''}
              onChange={(event) => setSelectedVehicleId(event.target.value)}
            >
              {vehicleQuery.vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name}
                </option>
              ))}
            </select>
            <div className="flex gap-2">
              {presetOptions.map((preset) => (
                <Button key={preset} variant="secondary" onClick={() => handlePreset(preset)}>
                  {preset}d
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>

      {vehicleQuery.vehicles.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-500">Add a vehicle first to unlock DriveWise analytics.</p>
        </Card>
      ) : (
        <>
          <Card title="Custom range">
            <div className="flex flex-wrap gap-4 text-sm text-slate-600">
              <label className="flex flex-col">
                Start
                <input
                  type="date"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                  value={vehicleData.range.start.toISOString().slice(0, 10)}
                  onChange={(event) => vehicleData.setRange((prev) => ({ ...prev, start: startOfDay(new Date(event.target.value)) }))}
                />
              </label>
              <label className="flex flex-col">
                End
                <input
                  type="date"
                  className="rounded-xl border border-slate-200 px-3 py-2"
                  value={vehicleData.range.end.toISOString().slice(0, 10)}
                  onChange={(event) => vehicleData.setRange((prev) => ({ ...prev, end: endOfDay(new Date(event.target.value)) }))}
                />
              </label>
            </div>
          </Card>

          {loading ? (
            <Card>
              <Spinner label="Loading analytics" />
            </Card>
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Distance</p>
                  <p className="text-3xl font-bold text-slate-900">{vehicleData.rangeSummary.distance} km</p>
                </Card>
                <Card>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Fuel</p>
                  <p className="text-3xl font-bold text-slate-900">{vehicleData.rangeSummary.fuel.toFixed(1)} L</p>
                </Card>
                <Card>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Total spend</p>
                  <p className="text-3xl font-bold text-slate-900">₹{vehicleData.rangeSummary.totalExpense.toFixed(0)}</p>
                </Card>
                <Card>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Cost / km</p>
                  <p className="text-3xl font-bold text-slate-900">₹{vehicleData.rangeSummary.costPerKm.toFixed(2)}</p>
                </Card>
              </div>

              <div className="grid gap-6 lg:grid-cols-2">
                <Card title="Mileage (full tanks in range)">
                  <div className="h-80">
                    {vehicleData.rangeMileageTrend.length === 0 ? (
                      <div className="flex h-full items-center justify-center text-sm text-slate-500">Log two full tank entries inside this range.</div>
                    ) : (
                      <ResponsiveContainer>
                        <LineChart data={vehicleData.rangeMileageTrend} margin={{ left: -10 }}>
                          <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                          <XAxis dataKey={(point) => format(new Date(point.date), 'MMM d')} tick={{ fontSize: 12 }} />
                          <YAxis unit=" km/L" tick={{ fontSize: 12 }} />
                          <Tooltip formatter={(value: number) => `${value.toFixed(2)} km/L`} />
                          <Line type="monotone" dataKey="mileage" stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </Card>
                <Card title="Daily spending">
                  <div className="h-80">
                    <ResponsiveContainer>
                      <BarChart data={spendingSeries} margin={{ left: -20 }}>
                        <CartesianGrid strokeDasharray="4 4" stroke="#e2e8f0" />
                        <XAxis dataKey="label" tick={{ fontSize: 12 }} hide={spendingSeries.length > 20} />
                        <YAxis tickFormatter={(value) => `₹${value.toFixed(0)}`} />
                        <Tooltip formatter={(value: number) => `₹${value.toFixed(0)}`} />
                        <Legend />
                        <Bar dataKey="fuel" name="Fuel" fill="#4f46e5" radius={[8, 8, 0, 0]} />
                        <Bar dataKey="expense" name="Non-fuel" fill="#f97316" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <Card title="Range cost breakdown">
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl bg-indigo-50 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-indigo-500">Fuel</p>
                    <p className="text-2xl font-semibold text-indigo-900">₹{rangeCostBreakdown.fuel.toFixed(0)}</p>
                  </div>
                  <div className="rounded-2xl bg-emerald-50 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-emerald-500">Maintenance</p>
                    <p className="text-2xl font-semibold text-emerald-900">₹{rangeCostBreakdown.maintenance.toFixed(0)}</p>
                  </div>
                  <div className="rounded-2xl bg-amber-50 p-4">
                    <p className="text-xs uppercase tracking-[0.3em] text-amber-500">Other</p>
                    <p className="text-2xl font-semibold text-amber-900">₹{rangeCostBreakdown.other.toFixed(0)}</p>
                  </div>
                </div>
              </Card>

              <div className="grid gap-4 lg:grid-cols-2">
                <Card title="Fuel logs in range">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="py-2">Date</th>
                        <th>Odometer</th>
                        <th>Qty (L)</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicleData.rangeFuelLogs.slice(-6).map((log) => (
                        <tr key={log.id} className="border-t border-slate-100 text-slate-700">
                          <td className="py-2">{format(new Date(log.fill_date), 'MMM d')}</td>
                          <td>{log.odometer.toLocaleString()} km</td>
                          <td>{log.fuel_quantity_l.toFixed(2)}</td>
                          <td>₹{log.total_price.toFixed(0)}</td>
                        </tr>
                      ))}
                      {vehicleData.rangeFuelLogs.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-4 text-center text-slate-500">
                            No fill-ups captured in this range.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </Card>
                <Card title="Expense logs in range">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="text-slate-500">
                        <th className="py-2">Date</th>
                        <th>Category</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vehicleData.rangeExpenses.slice(-6).map((expense) => (
                        <tr key={expense.id} className="border-t border-slate-100 text-slate-700">
                          <td className="py-2">{format(new Date(expense.expense_date), 'MMM d')}</td>
                          <td className="capitalize">{expense.category}</td>
                          <td>₹{expense.cost.toFixed(0)}</td>
                        </tr>
                      ))}
                      {vehicleData.rangeExpenses.length === 0 && (
                        <tr>
                          <td colSpan={3} className="py-4 text-center text-slate-500">
                            No maintenance / misc expenses logged.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </Card>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
