import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Trash2, Pencil, Gauge } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { useVehicles } from '../hooks/useVehicles'
import { deleteVehicle } from '../services/trackerService'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Vehicle } from '../types/tracker'
import { VehicleForm } from '../components/forms/VehicleForm'

export const VehiclesPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const { vehicles, loading, refresh } = useVehicles(userId ?? undefined)
  const [modalVehicle, setModalVehicle] = useState<Vehicle | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (!userId) return null

  const handleDelete = async (vehicleId: string) => {
    if (!window.confirm('Delete this vehicle and all of its logs?')) return
    try {
      await deleteVehicle(vehicleId)
      toast.success('Vehicle removed')
      refresh()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Garage</h1>
          <p className="text-sm text-slate-500">Manage every vehicle connected to DriveWise.</p>
        </div>
        <Button
          className="ml-auto"
          onClick={() => {
            setModalVehicle(null)
            setIsModalOpen(true)
          }}
        >
          Add vehicle
        </Button>
      </div>

      {loading ? (
        <Card>
          <p className="text-sm text-slate-500">Loading vehicles…</p>
        </Card>
      ) : vehicles.length === 0 ? (
        <Card>
          <p className="text-sm text-slate-500">No vehicles yet. Tap “Add vehicle” to get started.</p>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {vehicles.map((vehicle) => (
            <Card key={vehicle.id} className="flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
                    <Gauge className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{vehicle.name}</h3>
                    <p className="text-sm text-slate-500 capitalize">
                      {vehicle.vehicle_type} • {vehicle.fuel_type}
                    </p>
                  </div>
                </div>
                <dl className="grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                  <div className="rounded-2xl bg-slate-50 px-3 py-2">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Initial ODO</p>
                    <p className="text-base font-semibold text-slate-900">{vehicle.initial_odometer.toLocaleString()} km</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 px-3 py-2">
                    <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Last service</p>
                    <p className="text-base font-semibold text-slate-900">{vehicle.last_service_date ?? '—'}</p>
                  </div>
                </dl>
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  to={`/?vehicle=${vehicle.id}`}
                  className="inline-flex items-center rounded-lg bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Open dashboard
                </Link>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setModalVehicle(vehicle)
                    setIsModalOpen(true)
                  }}
                >
                  <Pencil className="mr-2 h-4 w-4" /> Edit
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(vehicle.id)}>
                  <Trash2 className="mr-2 h-4 w-4 text-rose-500" /> Remove
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <VehicleForm
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        userId={userId}
        initialValues={modalVehicle}
        onSaved={() => refresh()}
      />
    </div>
  )
}
