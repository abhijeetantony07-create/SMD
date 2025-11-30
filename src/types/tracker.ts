export type UUID = string

export interface Profile {
  id: UUID
  full_name: string
  email: string
  phone: string
  onboarding_complete: boolean
  created_at: string
}

export interface BaseLog {
  id: UUID
  user_id: UUID
  created_at: string
  timestamp: string
  comment?: string | null
}

export interface CigaretteLog extends BaseLog {
  count: number
}

export interface WaterLog extends BaseLog {
  amount_ml: number
}

export interface GymLog extends BaseLog {
  duration_minutes: number
  activity_type: string
}

export interface TodoItem {
  id: UUID
  user_id: UUID
  title: string
  is_completed: boolean
  created_at: string
  completed_at?: string | null
}

export interface HappyLog extends BaseLog {
  activity_title: string
  mood_rating: number
}

export type TimelineItemType = 'cigarette' | 'water' | 'gym' | 'todo' | 'happy'

export interface TimelineItem {
  id: string
  type: TimelineItemType
  timestamp: string
  label: string
  detail?: string
}

export interface DateRange {
  start: Date
  end: Date
}
