import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Fuel, PlusCircle, Receipt, BellRing } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { Timeline } from '../components/dashboard/Timeline'
import { ChartsSection } from '../components/dashboard/ChartsSection'
import { useAuth } from '../context/AuthContext'
import { useVehicles } from '../hooks/useVehicles'
import { useVehicleData } from '../hooks/useVehicleData'
import { Spinner } from '../components/feedback/Spinner'
import { VehicleForm } from '../components/forms/VehicleForm'
import { FuelLogForm } from '../components/forms/FuelLogForm'
import { ExpenseForm } from '../components/forms/ExpenseForm'
import { ReminderForm } from '../components/forms/ReminderForm'

const rangeLabels = ['30d snapshot']

export const DashboardPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const vehicleQuery = useVehicles(userId ?? undefined)
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null)
  const [modal, setModal] = useState<null | 'vehicle' | 'fuel' | 'expense' | 'reminder'>(null)
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedVehicle = useMemo(
    () => vehicleQuery.vehicles.find((vehicle) => vehicle.id === selectedVehicleId) ?? null,
    [selectedVehicleId, vehicleQuery.vehicles],
  )
  const dashboard = useVehicleData(userId ?? undefined, selectedVehicleId ?? undefined)

  useEffect(() => {
    if (!selectedVehicleId && vehicleQuery.vehicles.length) {
      setSelectedVehicleId(vehicleQuery.vehicles[0].id)
    }
  }, [selectedVehicleId, vehicleQuery.vehicles])

  useEffect(() => {
    const vehicleParam = searchParams.get('vehicle')
    if (vehicleParam && vehicleQuery.vehicles.find((vehicle) => vehicle.id === vehicleParam)) {
      setSelectedVehicleId(vehicleParam)
      const next = new URLSearchParams(searchParams)
      next.delete('vehicle')
      setSearchParams(next, { replace: true })
    }
  }, [searchParams, setSearchParams, vehicleQuery.vehicles])

  const reminderSettings = dashboard.reminders[0]
  const lastFill = dashboard.fuelLogs.length ? dashboard.fuelLogs[dashboard.fuelLogs.length - 1] : null

  const emptyState = !vehicleQuery.loading && vehicleQuery.vehicles.length === 0

  if (!userId) return null

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">DriveWise Control Room</h1>
          <p className="text-sm text-slate-500">Track mileage, monitor rupee burn, and stay service-ready.</p>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-3">
          {vehicleQuery.vehicles.length > 0 && (
            <select
              className="rounded-2xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              value={selectedVehicleId ?? ''}
              onChange={(event) => setSelectedVehicleId(event.target.value)}
            >
              {vehicleQuery.vehicles.map((vehicle) => (
                <option key={vehicle.id} value={vehicle.id}>
                  {vehicle.name} ({vehicle.vehicle_type})
                </option>
              ))}
            </select>
          )}
          <Button variant="secondary" onClick={() => setModal('vehicle')}>
            <PlusCircle className="mr-2 h-4 w-4" /> Add vehicle
          </Button>
        </div>
      </div>

      {vehicleQuery.loading || dashboard.loading ? (
        <div className="rounded-3xl bg-white py-16">
          <Spinner label="Crunching your telemetry" />
        </div>
      ) : emptyState ? (
        <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-indigo-800 p-10 text-white shadow-2xl">
          <p className="text-sm uppercase tracking-[0.4em] text-white/70">Welcome to DriveWise</p>
          <h2 className="mt-4 text-3xl font-bold">Optimise every litre and kilometre</h2>
          <p className="mt-2 max-w-2xl text-white/80">
            Upload your fuel bills or enter readings manually to get accurate km/L, rupee-per-km, and service reminders for cars,
            bikes, or fleets.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            <Card className="bg-white/10" title="Fuel density matters">
              <p className="text-sm text-white/80">Petrol ideal: 730–770 kg/m³ @ 15°C. Capture density on every log to spot dilution.</p>
            </Card>
            <Card className="bg-white/10" title="Full Tank method">
              <p className="text-sm text-white/80">We calculate mileage only between consecutive full tanks for accuracy.</p>
            </Card>
            <Card className="bg-white/10" title="Optimization guide">
              <ul className="list-disc pl-5 text-sm text-white/80">
                <li>Maintain tyre pressure weekly</li>
                <li>Use trusted pumps & morning fills</li>
                <li>Combine short trips to avoid cold starts</li>
              </ul>
            </Card>
          </div>
          <Button className="mt-8" size="lg" onClick={() => setModal('vehicle')}>
            Add Your First Vehicle
          </Button>
        </div>
      ) : (
        <>
          <SummaryCards totals={dashboard.snapshot?.lifetimeTotals ?? null} vehicleName={selectedVehicle?.name ?? ''} lastFill={lastFill} />

          <Card className="bg-gradient-to-r from-indigo-50 to-slate-50">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3 text-slate-700">
                <Fuel className="h-10 w-10 rounded-2xl bg-white p-2 text-indigo-500" />
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{rangeLabels[0]}</p>
                  <p className="text-base font-semibold text-slate-900">Full Tank method · {dashboard.rangeSummary.distance} km</p>
                  <p className="text-xs text-slate-500">
                    Fuel {dashboard.rangeSummary.fuel.toFixed(1)} L · Expense ₹{dashboard.rangeSummary.totalExpense.toFixed(0)} · Cost/km ₹
                    {dashboard.rangeSummary.costPerKm.toFixed(2)}
                  </p>
                </div>
              </div>
              <div className="ml-auto flex flex-wrap gap-3">
                <Button onClick={() => setModal('fuel')} disabled={!selectedVehicleId}>
                  <Fuel className="mr-2 h-4 w-4" /> Add fuel log
                </Button>
                <Button variant="secondary" onClick={() => setModal('expense')} disabled={!selectedVehicleId}>
                  <Receipt className="mr-2 h-4 w-4" /> Log expense
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setModal('reminder')
                  }}
                  disabled={!selectedVehicleId}
                >
                  <BellRing className="mr-2 h-4 w-4" /> Reminders
                </Button>
              </div>
            </div>
          </Card>

          {dashboard.snapshot?.reminderAlerts.length ? (
            <div className="grid gap-4 lg:grid-cols-2">
              {dashboard.snapshot.reminderAlerts.map((alert) => (
                <div key={alert.vehicle_id} className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                  <BellRing className="h-5 w-5" />
                  <div>
                    <p className="text-sm font-semibold">{alert.label}</p>
                    {alert.due_in_days != null && <p className="text-xs">Due in {alert.due_in_days} days</p>}
                    {alert.due_in_km != null && <p className="text-xs">Due in {alert.due_in_km} km</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : null}

          <ChartsSection mileageTrend={dashboard.snapshot?.mileageTrend ?? []} costBreakdown={dashboard.snapshot?.costBreakdown ?? { fuel: 0, maintenance: 0, other: 0 }} />

          <div className="grid gap-4 lg:grid-cols-2">
            <Timeline items={dashboard.snapshot?.timeline ?? []} />
            <Card title="Vehicle profile" className="bg-white">
              {selectedVehicle ? (
                <dl className="grid gap-3 text-sm text-slate-600">
                  <div className="flex justify-between rounded-2xl bg-slate-50 px-3 py-2">
                    <span>Type</span>
                    <span className="font-semibold text-slate-900 capitalize">{selectedVehicle.vehicle_type}</span>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-slate-50 px-3 py-2">
                    <span>Fuel</span>
                    <span className="font-semibold text-slate-900 capitalize">{selectedVehicle.fuel_type}</span>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-slate-50 px-3 py-2">
                    <span>Initial odometer</span>
                    <span className="font-semibold text-slate-900">{selectedVehicle.initial_odometer.toLocaleString()} km</span>
                  </div>
                  <div className="flex justify-between rounded-2xl bg-slate-50 px-3 py-2">
                    <span>Last service</span>
                    <span className="font-semibold text-slate-900">
                      {selectedVehicle.last_service_date ? selectedVehicle.last_service_date : 'Not captured'}
                    </span>
                  </div>
                </dl>
              ) : (
                <p className="text-sm text-slate-500">Select a vehicle to view its profile.</p>
              )}
            </Card>
          </div>
        </>
      )}

      <VehicleForm
        isOpen={modal === 'vehicle'}
        onClose={() => setModal(null)}
        userId={userId}
        initialValues={selectedVehicle}
        onSaved={() => {
          vehicleQuery.refresh()
          dashboard.refresh()
        }}
      />
      <FuelLogForm
        isOpen={modal === 'fuel'}
        onClose={() => setModal(null)}
        userId={userId}
        vehicleId={selectedVehicleId}
        onCreated={() => dashboard.refresh()}
      />
      <ExpenseForm
        isOpen={modal === 'expense'}
        onClose={() => setModal(null)}
        userId={userId}
        vehicleId={selectedVehicleId}
        onCreated={() => dashboard.refresh()}
      />
      {selectedVehicleId && (
        <ReminderForm
          isOpen={modal === 'reminder'}
          onClose={() => setModal(null)}
          userId={userId}
          vehicleId={selectedVehicleId}
          initialValues={reminderSettings ?? null}
          onSaved={() => dashboard.refresh()}
        />
      )}
    </div>
  )
}
