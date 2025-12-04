import { supabase } from '../lib/supabaseClient'
import { DashboardSnapshot, DateRange, ExportBundle, ExpenseLog, FuelLog, Profile, ReminderSetting, Vehicle } from '../types/tracker'
import {
  buildCostBreakdown,
  buildTimeline,
  calculateMileageTrend,
  computeLifetimeTotals,
  evaluateReminders,
  filterExpenseLogsByRange,
  filterFuelLogsByRange,
} from '../utils/calculations'

const RECEIPT_BUCKET = 'drivewise-uploads'

const throwIfError = <T>(data: T, error: Error | null) => {
  if (error) throw error
  return data
}

export const fetchProfile = async (userId: string) => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return throwIfError(data as Profile, error)
}

export const saveProfile = async (profile: Partial<Profile>) => {
  if (!profile.id) throw new Error('Profile id is required')
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'id' })
    .select()
    .single()
  return throwIfError(data as Profile, error)
}

export const fetchVehicles = async (userId: string) => {
  const { data, error } = await supabase.from('vehicles').select('*').eq('user_id', userId).order('created_at', { ascending: true })
  return throwIfError((data as Vehicle[]) ?? [], error)
}

export const upsertVehicle = async (payload: Partial<Vehicle> & { user_id: string }) => {
  const { data, error } = await supabase.from('vehicles').upsert(payload, { onConflict: 'id' }).select().single()
  return throwIfError(data as Vehicle, error)
}

export const deleteVehicle = async (vehicleId: string) => {
  const { error } = await supabase.from('vehicles').delete().eq('id', vehicleId)
  if (error) throw error
}

export const recordFuelLog = async (payload: Omit<FuelLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('fuel_logs').insert(payload).select().single()
  return throwIfError(data as FuelLog, error)
}

export const recordExpenseLog = async (payload: Omit<ExpenseLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('expense_logs').insert(payload).select().single()
  return throwIfError(data as ExpenseLog, error)
}

export const upsertReminderSetting = async (payload: Partial<ReminderSetting> & { user_id: string; vehicle_id: string }) => {
  const { data, error } = await supabase.from('reminder_settings').upsert(payload, { onConflict: 'id' }).select().single()
  return throwIfError(data as ReminderSetting, error)
}

export const uploadReceiptImage = async (file: File, userId: string) => {
  const fileName = `${userId}/${Date.now()}-${file.name}`
  const { error } = await supabase.storage.from(RECEIPT_BUCKET).upload(fileName, file, {
    contentType: file.type,
    upsert: true,
  })
  if (error) throw error
  const { data } = await supabase.storage.from(RECEIPT_BUCKET).createSignedUrl(fileName, 60 * 60 * 24)
  return data?.signedUrl ?? fileName
}

export const fetchVehicleBundle = async (userId: string, vehicleId: string) => {
  const [vehicleRes, fuelRes, expenseRes, reminderRes] = await Promise.all([
    supabase.from('vehicles').select('*').eq('id', vehicleId).eq('user_id', userId).single(),
    supabase
      .from('fuel_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('vehicle_id', vehicleId)
      .order('fill_date', { ascending: true }),
    supabase
      .from('expense_logs')
      .select('*')
      .eq('user_id', userId)
      .eq('vehicle_id', vehicleId)
      .order('expense_date', { ascending: true }),
    supabase.from('reminder_settings').select('*').eq('user_id', userId).eq('vehicle_id', vehicleId),
  ])

  const vehicle = throwIfError(vehicleRes.data as Vehicle, vehicleRes.error)
  const fuelLogs = throwIfError((fuelRes.data as FuelLog[]) ?? [], fuelRes.error)
  const expenses = throwIfError((expenseRes.data as ExpenseLog[]) ?? [], expenseRes.error)
  const reminders = throwIfError((reminderRes.data as ReminderSetting[]) ?? [], reminderRes.error)

  return { vehicle, fuelLogs, expenses, reminders }
}

export const buildDashboardSnapshot = (
  vehicle: Vehicle,
  fuelLogs: FuelLog[],
  expenses: ExpenseLog[],
  reminders: ReminderSetting[],
  range: DateRange,
): DashboardSnapshot => {
  const mileageTrend = calculateMileageTrend(fuelLogs)
  const lifetimeTotals = computeLifetimeTotals(vehicle, fuelLogs, expenses, mileageTrend)
  const costBreakdown = buildCostBreakdown(vehicle, fuelLogs, expenses)
  const timeline = buildTimeline(
    filterFuelLogsByRange(fuelLogs, range.start, range.end),
    filterExpenseLogsByRange(expenses, range.start, range.end),
  )
  const currentOdometer = Math.max(vehicle.initial_odometer, ...fuelLogs.map((log) => log.odometer))
  const reminderAlerts = evaluateReminders(reminders, currentOdometer, vehicle.name)

  return {
    vehicle,
    lifetimeTotals,
    mileageTrend,
    costBreakdown,
    timeline,
    reminderAlerts,
  }
}

export const exportUserData = async (userId: string): Promise<ExportBundle> => {
  const [vehiclesRes, fuelRes, expenseRes, reminderRes] = await Promise.all([
    supabase.from('vehicles').select('*').eq('user_id', userId),
    supabase.from('fuel_logs').select('*').eq('user_id', userId),
    supabase.from('expense_logs').select('*').eq('user_id', userId),
    supabase.from('reminder_settings').select('*').eq('user_id', userId),
  ])

  return {
    vehicles: throwIfError((vehiclesRes.data as Vehicle[]) ?? [], vehiclesRes.error),
    fuel_logs: throwIfError((fuelRes.data as FuelLog[]) ?? [], fuelRes.error),
    expense_logs: throwIfError((expenseRes.data as ExpenseLog[]) ?? [], expenseRes.error),
    reminder_settings: throwIfError((reminderRes.data as ReminderSetting[]) ?? [], reminderRes.error),
  }
}

export const importUserData = async (userId: string, payload: ExportBundle) => {
  if (!payload) throw new Error('No data to import')

  const vehicles = payload.vehicles.map((vehicle) => ({ ...vehicle, user_id: userId }))
  const fuelLogs = payload.fuel_logs.map((log) => ({ ...log, user_id: userId }))
  const expenses = payload.expense_logs.map((expense) => ({ ...expense, user_id: userId }))
  const reminders = payload.reminder_settings.map((reminder) => ({ ...reminder, user_id: userId }))

  await Promise.all([
    vehicles.length ? supabase.from('vehicles').upsert(vehicles, { onConflict: 'id' }) : Promise.resolve(),
    fuelLogs.length ? supabase.from('fuel_logs').upsert(fuelLogs, { onConflict: 'id' }) : Promise.resolve(),
    expenses.length ? supabase.from('expense_logs').upsert(expenses, { onConflict: 'id' }) : Promise.resolve(),
    reminders.length ? supabase.from('reminder_settings').upsert(reminders, { onConflict: 'id' }) : Promise.resolve(),
  ])
}
