import { supabase } from '../lib/supabaseClient'
import {
  CigaretteLog,
  WaterLog,
  GymLog,
  TodoItem,
  HappyLog,
  Profile,
  DateRange,
} from '../types/tracker'

const toISO = (date: Date) => date.toISOString()

const rangeFilter = (query: ReturnType<typeof supabase.from<any>>, range: DateRange) => {
  return query
    .gte('timestamp', toISO(range.start))
    .lte('timestamp', toISO(range.end))
}

const throwIfError = <T>(data: T, error: Error | null) => {
  if (error) {
    throw error
  }
  return data
}

export const fetchProfile = async (userId: string) => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  return throwIfError(data as Profile, error)
}

export const saveProfile = async (profile: Partial<Profile>) => {
  if (!profile.id) throw new Error('Profile id is required')
  const hasEmail = Object.prototype.hasOwnProperty.call(profile, 'email')
  const query = hasEmail
    ? supabase.from('profiles').upsert(profile, { onConflict: 'id' })
    : supabase.from('profiles').update(profile).eq('id', profile.id)
  const { data, error } = await query.select().single()
  return throwIfError(data as Profile, error)
}

export const fetchTrackerBundle = async (userId: string, range: DateRange) => {
  const [cigarettes, water, gym, todos, happy] = await Promise.all([
    rangeFilter(supabase.from('cigarette_logs').select('*').eq('user_id', userId).order('timestamp', { ascending: false }), range),
    rangeFilter(supabase.from('water_logs').select('*').eq('user_id', userId).order('timestamp', { ascending: false }), range),
    rangeFilter(supabase.from('gym_logs').select('*').eq('user_id', userId).order('timestamp', { ascending: false }), range),
    supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', toISO(range.start))
      .lte('created_at', toISO(range.end))
      .order('created_at', { ascending: false }),
    rangeFilter(supabase.from('happy_me_logs').select('*').eq('user_id', userId).order('timestamp', { ascending: false }), range),
  ])

  return {
    cigarettes: throwIfError(cigarettes.data as CigaretteLog[], cigarettes.error) ?? [],
    water: throwIfError(water.data as WaterLog[], water.error) ?? [],
    gym: throwIfError(gym.data as GymLog[], gym.error) ?? [],
    todos: throwIfError(todos.data as TodoItem[], todos.error) ?? [],
    happy: throwIfError(happy.data as HappyLog[], happy.error) ?? [],
  }
}

export const insertCigaretteLog = async (payload: Omit<CigaretteLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('cigarette_logs').insert(payload).select().single()
  return throwIfError(data as CigaretteLog, error)
}

export const insertWaterLog = async (payload: Omit<WaterLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('water_logs').insert(payload).select().single()
  return throwIfError(data as WaterLog, error)
}

export const insertGymLog = async (payload: Omit<GymLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('gym_logs').insert(payload).select().single()
  return throwIfError(data as GymLog, error)
}

export const insertHappyLog = async (payload: Omit<HappyLog, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('happy_me_logs').insert(payload).select().single()
  return throwIfError(data as HappyLog, error)
}

export const createTodo = async (payload: Omit<TodoItem, 'id' | 'created_at'>) => {
  const { data, error } = await supabase.from('todos').insert(payload).select().single()
  return throwIfError(data as TodoItem, error)
}

export const toggleTodoStatus = async (todoId: string, is_completed: boolean) => {
  const { data, error } = await supabase
    .from('todos')
    .update({ is_completed, completed_at: is_completed ? new Date().toISOString() : null })
    .eq('id', todoId)
    .select()
    .single()
  return throwIfError(data as TodoItem, error)
}

export const deleteTodo = async (todoId: string) => {
  const { error } = await supabase.from('todos').delete().eq('id', todoId)
  if (error) throw error
}
