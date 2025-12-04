import { addMonths, differenceInDays, parseISO } from 'date-fns'
import {
  CostBreakdown,
  ExpenseLog,
  FuelLog,
  LifetimeTotals,
  MileagePoint,
  ReminderAlert,
  ReminderSetting,
  TimelineItem,
  Vehicle,
} from '../types/tracker'

const sum = (values: number[]) => values.reduce((acc, value) => acc + (Number.isFinite(value) ? value : 0), 0)

export const calculateMileageTrend = (fuelLogs: FuelLog[]): MileagePoint[] => {
  const fullTanks = [...fuelLogs]
    .filter((log) => log.tank_status === 'full')
    .sort((a, b) => new Date(a.fill_date).getTime() - new Date(b.fill_date).getTime())

  const points: MileagePoint[] = []
  for (let index = 1; index < fullTanks.length; index += 1) {
    const prev = fullTanks[index - 1]
    const current = fullTanks[index]
    const distance = current.odometer - prev.odometer
    if (distance <= 0 || current.fuel_quantity_l <= 0) continue
    const mileage = distance / current.fuel_quantity_l
    points.push({
      id: current.id,
      date: current.fill_date,
      mileage: Number(mileage.toFixed(2)),
      distance: Number(distance.toFixed(1)),
      odometer: current.odometer,
      fuelQuantity: current.fuel_quantity_l,
    })
  }
  return points
}

export const computeLifetimeTotals = (
  vehicle: Vehicle,
  fuelLogs: FuelLog[],
  expenses: ExpenseLog[],
  mileageTrend: MileagePoint[],
): LifetimeTotals => {
  const odometers = [vehicle.initial_odometer, ...fuelLogs.map((log) => log.odometer)]
  const maxOdo = Math.max(...odometers)
  const minOdo = Math.min(...odometers)
  const totalDistanceKm = Math.max(maxOdo - minOdo, 0)
  const totalFuelL = sum(fuelLogs.map((log) => log.fuel_quantity_l))
  const fuelExpense = sum(fuelLogs.map((log) => log.total_price))
  const maintenanceExpenses =
    (vehicle.last_service_cost ?? 0) + sum(expenses.filter((expense) => expense.category === 'maintenance').map((expense) => expense.cost))
  const otherExpenseFromLogs = sum(expenses.filter((expense) => expense.category !== 'maintenance').map((expense) => expense.cost))
  const totalExpense = fuelExpense + maintenanceExpenses + otherExpenseFromLogs
  const avgMileage = mileageTrend.length ? sum(mileageTrend.map((point) => point.mileage)) / mileageTrend.length : 0
  const costPerKm = totalDistanceKm > 0 ? totalExpense / totalDistanceKm : 0

  return {
    totalDistanceKm: Number(totalDistanceKm.toFixed(1)),
    totalFuelL: Number(totalFuelL.toFixed(2)),
    totalExpense: Number(totalExpense.toFixed(2)),
    avgMileage: Number(avgMileage.toFixed(2)),
    costPerKm: Number(costPerKm.toFixed(2)),
  }
}

export const buildCostBreakdown = (vehicle: Vehicle, fuelLogs: FuelLog[], expenses: ExpenseLog[]): CostBreakdown => {
  const fuel = sum(fuelLogs.map((log) => log.total_price))
  const maintenance = (vehicle.last_service_cost ?? 0) +
    sum(expenses.filter((expense) => expense.category === 'maintenance').map((expense) => expense.cost))
  const other = sum(expenses.filter((expense) => expense.category !== 'maintenance').map((expense) => expense.cost))
  return {
    fuel: Number(fuel.toFixed(2)),
    maintenance: Number(maintenance.toFixed(2)),
    other: Number(other.toFixed(2)),
  }
}

export const buildTimeline = (fuelLogs: FuelLog[], expenses: ExpenseLog[]): TimelineItem[] => {
  const fuelItems: TimelineItem[] = fuelLogs.map((log) => ({
    id: `fuel-${log.id}`,
    type: 'fuel',
    timestamp: log.fill_date,
    title: `${log.fuel_quantity_l.toFixed(2)}L @ ₹${log.unit_price.toFixed(2)} (${log.tank_status === 'full' ? 'Full tank' : 'Partial'})`,
    description: log.notes ?? undefined,
    amount: log.total_price,
  }))

  const expenseItems: TimelineItem[] = expenses.map((expense) => ({
    id: `expense-${expense.id}`,
    type: 'expense',
    timestamp: expense.expense_date,
    title: `${expense.category} • ₹${expense.cost.toFixed(2)}`,
    description: expense.notes ?? undefined,
    amount: expense.cost,
  }))

  return [...fuelItems, ...expenseItems]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 15)
}

export const evaluateReminders = (
  reminders: ReminderSetting[],
  currentOdometer: number,
  vehicleName: string,
): ReminderAlert[] => {
  const today = new Date()
  const alerts: ReminderAlert[] = []

  reminders.forEach((reminder) => {
    if (reminder.remind_every_months && reminder.last_service_date) {
      const lastService = parseISO(reminder.last_service_date)
      const nextServiceDate = reminder.next_service_date
        ? parseISO(reminder.next_service_date)
        : addMonths(lastService, reminder.remind_every_months)
      const daysUntilDue = differenceInDays(nextServiceDate, today)
      if (daysUntilDue <= 30) {
        alerts.push({
          vehicle_id: reminder.vehicle_id,
          label: `${vehicleName}: Service ${daysUntilDue <= 0 ? 'due now' : 'due soon'}`,
          status: daysUntilDue <= 0 ? 'due' : 'upcoming',
          due_in_days: daysUntilDue,
        })
      }
    }

    if (reminder.remind_every_km && reminder.last_service_odometer != null) {
      const targetOdometer = reminder.next_service_odometer ?? reminder.last_service_odometer + reminder.remind_every_km
      const kmLeft = targetOdometer - currentOdometer
      if (kmLeft <= 100) {
        alerts.push({
          vehicle_id: reminder.vehicle_id,
          label: `${vehicleName}: Service in ${Math.max(kmLeft, 0).toFixed(0)} km`,
          status: kmLeft <= 0 ? 'due' : 'upcoming',
          due_in_km: Number(kmLeft.toFixed(0)),
        })
      }
    }
  })

  return alerts
}

export const filterFuelLogsByRange = (fuelLogs: FuelLog[], start: Date, end: Date) => {
  const startMs = start.getTime()
  const endMs = end.getTime()
  return fuelLogs.filter((log) => {
    const ts = new Date(log.fill_date).getTime()
    return ts >= startMs && ts <= endMs
  })
}

export const filterExpenseLogsByRange = (expenses: ExpenseLog[], start: Date, end: Date) => {
  const startMs = start.getTime()
  const endMs = end.getTime()
  return expenses.filter((expense) => {
    const ts = new Date(expense.expense_date).getTime()
    return ts >= startMs && ts <= endMs
  })
}
