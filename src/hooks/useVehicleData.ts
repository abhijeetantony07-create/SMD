import { endOfDay, startOfDay, subDays } from 'date-fns'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { DashboardSnapshot, DateRange, ExpenseLog, FuelLog, ReminderSetting, Vehicle } from '../types/tracker'
import { buildDashboardSnapshot, fetchVehicleBundle } from '../services/trackerService'
import { calculateMileageTrend, filterExpenseLogsByRange, filterFuelLogsByRange } from '../utils/calculations'

const buildDefaultRange = (): DateRange => ({
  start: startOfDay(subDays(new Date(), 29)),
  end: endOfDay(new Date()),
})

export const useVehicleData = (userId?: string, vehicleId?: string) => {
  const [range, setRange] = useState<DateRange>(buildDefaultRange)
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([])
  const [expenses, setExpenses] = useState<ExpenseLog[]>([])
  const [reminders, setReminders] = useState<ReminderSetting[]>([])
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    if (!userId || !vehicleId) {
      setVehicle(null)
      setFuelLogs([])
      setExpenses([])
      setReminders([])
      setSnapshot(null)
      return
    }
    setLoading(true)
    setError(null)
    try {
      const bundle = await fetchVehicleBundle(userId, vehicleId)
      setVehicle(bundle.vehicle)
      setFuelLogs(bundle.fuelLogs)
      setExpenses(bundle.expenses)
      setReminders(bundle.reminders)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }, [userId, vehicleId])

  useEffect(() => {
    refresh()
  }, [refresh])

  useEffect(() => {
    if (!vehicle) {
      setSnapshot(null)
      return
    }
    const nextSnapshot = buildDashboardSnapshot(vehicle, fuelLogs, expenses, reminders, range)
    setSnapshot(nextSnapshot)
  }, [vehicle, fuelLogs, expenses, reminders, range])

  const rangeFuelLogs = useMemo(() => filterFuelLogsByRange(fuelLogs, range.start, range.end), [fuelLogs, range])
  const rangeExpenses = useMemo(() => filterExpenseLogsByRange(expenses, range.start, range.end), [expenses, range])
  const rangeMileageTrend = useMemo(() => calculateMileageTrend(rangeFuelLogs), [rangeFuelLogs])

  const rangeSummary = useMemo(() => {
    const distance = rangeMileageTrend.reduce((acc, point) => acc + point.distance, 0)
    const fuel = rangeFuelLogs.reduce((acc, log) => acc + log.fuel_quantity_l, 0)
    const fuelCost = rangeFuelLogs.reduce((acc, log) => acc + log.total_price, 0)
    const expenseCost = rangeExpenses.reduce((acc, log) => acc + log.cost, 0)
    const totalExpense = fuelCost + expenseCost
    const costPerKm = distance > 0 ? totalExpense / distance : 0
    return {
      distance: Number(distance.toFixed(1)),
      fuel: Number(fuel.toFixed(2)),
      totalExpense: Number(totalExpense.toFixed(2)),
      costPerKm: Number(costPerKm.toFixed(2)),
    }
  }, [rangeFuelLogs, rangeExpenses, rangeMileageTrend])

  return {
    range,
    setRange,
    vehicle,
    fuelLogs,
    expenses,
    reminders,
    snapshot,
    rangeFuelLogs,
    rangeExpenses,
    rangeMileageTrend,
    rangeSummary,
    loading,
    error,
    refresh,
  }
}
