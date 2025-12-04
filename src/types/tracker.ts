export type UUID = string

export interface Profile {
  id: UUID
  full_name: string
  email: string
  phone: string
  onboarding_complete: boolean
  created_at: string
}

export type VehicleType = 'car' | 'bike' | 'other'
export type FuelType = 'petrol' | 'diesel'
export type TankStatus = 'full' | 'partial'
export type ExpenseCategory = 'maintenance' | 'toll' | 'parking' | 'insurance' | 'other'

export interface Vehicle {
  id: UUID
  user_id: UUID
  name: string
  vehicle_type: VehicleType
  fuel_type: FuelType
  initial_odometer: number
  latest_odometer?: number | null
  last_service_date?: string | null
  last_service_cost?: number | null
  created_at: string
}

export interface FuelLog {
  id: UUID
  user_id: UUID
  vehicle_id: UUID
  fill_date: string
  odometer: number
  fuel_quantity_l: number
  total_price: number
  unit_price: number
  fuel_density?: number | null
  tank_status: TankStatus
  receipt_url?: string | null
  notes?: string | null
  source: 'manual' | 'ocr'
  created_at: string
}

export interface ExpenseLog {
  id: UUID
  user_id: UUID
  vehicle_id: UUID
  expense_date: string
  odometer?: number | null
  category: ExpenseCategory
  cost: number
  notes?: string | null
  created_at: string
}

export interface ReminderSetting {
  id: UUID
  user_id: UUID
  vehicle_id: UUID
  remind_every_months?: number | null
  remind_every_km?: number | null
  last_service_date?: string | null
  last_service_odometer?: number | null
  next_service_date?: string | null
  next_service_odometer?: number | null
  created_at: string
  updated_at?: string
}

export interface ReminderAlert {
  vehicle_id: UUID
  label: string
  status: 'due' | 'upcoming'
  due_in_days?: number
  due_in_km?: number
}

export interface MileagePoint {
  id: string
  date: string
  mileage: number
  distance: number
  odometer: number
  fuelQuantity: number
}

export interface CostBreakdown {
  fuel: number
  maintenance: number
  other: number
}

export interface LifetimeTotals {
  totalDistanceKm: number
  totalFuelL: number
  totalExpense: number
  avgMileage: number
  costPerKm: number
}

export interface TimelineItem {
  id: string
  type: 'fuel' | 'expense'
  timestamp: string
  title: string
  description?: string
  amount?: number
}

export interface DashboardSnapshot {
  vehicle: Vehicle
  lifetimeTotals: LifetimeTotals
  mileageTrend: MileagePoint[]
  costBreakdown: CostBreakdown
  timeline: TimelineItem[]
  reminderAlerts: ReminderAlert[]
}

export interface ExportBundle {
  vehicles: Vehicle[]
  fuel_logs: FuelLog[]
  expense_logs: ExpenseLog[]
  reminder_settings: ReminderSetting[]
}

export interface DateRange {
  start: Date
  end: Date
}

export interface OcrExtraction {
  text: string
  odometer?: number
  fuelQuantity?: number
  totalPrice?: number
  unitPrice?: number
  density?: number
}
