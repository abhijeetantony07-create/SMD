import { useEffect, useMemo, useState } from 'react'
import { endOfDay, startOfDay, subDays, parseISO, isSameDay, format, eachDayOfInterval } from 'date-fns'
import {
  CigaretteLog,
  WaterLog,
  GymLog,
  TodoItem,
  HappyLog,
  DateRange,
  TimelineItem,
} from '../types/tracker'
import { fetchTrackerBundle } from '../services/trackerService'

const buildDefaultRange = (): DateRange => ({
  start: startOfDay(subDays(new Date(), 29)),
  end: endOfDay(new Date()),
})

interface TrackerState {
  cigarettes: CigaretteLog[]
  water: WaterLog[]
  gym: GymLog[]
  todos: TodoItem[]
  happy: HappyLog[]
}

const defaultState: TrackerState = {
  cigarettes: [],
  water: [],
  gym: [],
  todos: [],
  happy: [],
}

export const useTrackerData = (userId?: string) => {
  const [range, setRange] = useState<DateRange>(buildDefaultRange)
  const [state, setState] = useState<TrackerState>(defaultState)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const refresh = async () => {
    if (!userId) return
    setLoading(true)
    setError(null)
    try {
      const data = await fetchTrackerBundle(userId, range)
      setState(data)
    } catch (err) {
      console.error(err)
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId, range.start.getTime(), range.end.getTime()])

  const todaySummary = useMemo(() => {
    const today = new Date()
    const sumCigs = state.cigarettes.filter((log) => isSameDay(parseISO(log.timestamp), today)).reduce((acc, log) => acc + log.count, 0)
    const waterMl = state.water.filter((log) => isSameDay(parseISO(log.timestamp), today)).reduce((acc, log) => acc + log.amount_ml, 0)
    const gymEntries = state.gym.filter((log) => isSameDay(parseISO(log.timestamp), today))
    const gymMinutes = gymEntries.reduce((acc, log) => acc + log.duration_minutes, 0)
    const gymStatus = gymEntries.length > 0
    const todosToday = state.todos.filter((todo) => isSameDay(parseISO(todo.created_at), today))
    const todosCompleted = todosToday.filter((todo) => todo.is_completed).length
    const happyToday = state.happy.filter((log) => isSameDay(parseISO(log.timestamp), today))
    const avgMood = happyToday.length
      ? happyToday.reduce((acc, log) => acc + log.mood_rating, 0) / happyToday.length
      : 0

    return {
      cigarettes: sumCigs,
      waterMl,
      gymMinutes,
      gymStatus,
      todosCreated: todosToday.length,
      todosCompleted,
      happyCount: happyToday.length,
      avgMood,
    }
  }, [state])

  const timeline: TimelineItem[] = useMemo(() => {
    const items: TimelineItem[] = []
    state.cigarettes.forEach((log) => {
      items.push({
        id: `cig-${log.id}`,
        type: 'cigarette',
        timestamp: log.timestamp,
        label: `${log.count} cigarette${log.count > 1 ? 's' : ''}`,
        detail: log.comment ?? undefined,
      })
    })
    state.water.forEach((log) => {
      items.push({
        id: `water-${log.id}`,
        type: 'water',
        timestamp: log.timestamp,
        label: `${log.amount_ml} ml hydration`,
        detail: log.comment ?? undefined,
      })
    })
    state.gym.forEach((log) => {
      items.push({
        id: `gym-${log.id}`,
        type: 'gym',
        timestamp: log.timestamp,
        label: `${log.activity_type} · ${log.duration_minutes} min`,
        detail: log.comment ?? undefined,
      })
    })
    state.todos.forEach((todo) => {
      items.push({
        id: `todo-${todo.id}`,
        type: 'todo',
        timestamp: todo.created_at,
        label: `${todo.is_completed ? '✅' : '⬜️'} ${todo.title}`,
        detail: todo.is_completed && todo.completed_at ? `Completed ${format(parseISO(todo.completed_at), 'p')}` : undefined,
      })
    })
    state.happy.forEach((log) => {
      items.push({
        id: `happy-${log.id}`,
        type: 'happy',
        timestamp: log.timestamp,
        label: `${log.activity_title} · mood ${log.mood_rating}/5`,
        detail: log.comment ?? undefined,
      })
    })

    return items.sort((a, b) => (new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()))
  }, [state])

  const chartSeries = useMemo(() => {
    const days = eachDayOfInterval({ start: range.start, end: range.end })
    const baseChart = days.map((day) => ({
      day: format(day, 'MMM d'),
      dateKey: format(day, 'yyyy-MM-dd'),
      cigarettes: 0,
      water: 0,
      gymMinutes: 0,
      gymSessions: 0,
      todosCompleted: 0,
      todosCreated: 0,
      happyCount: 0,
      moodTotal: 0,
    }))

    const map = Object.fromEntries(baseChart.map((entry) => [entry.dateKey, entry]))

    state.cigarettes.forEach((log) => {
      const key = format(parseISO(log.timestamp), 'yyyy-MM-dd')
      if (map[key]) {
        map[key].cigarettes += log.count
      }
    })

    state.water.forEach((log) => {
      const key = format(parseISO(log.timestamp), 'yyyy-MM-dd')
      if (map[key]) {
        map[key].water += log.amount_ml
      }
    })

    state.gym.forEach((log) => {
      const key = format(parseISO(log.timestamp), 'yyyy-MM-dd')
      if (map[key]) {
        map[key].gymMinutes += log.duration_minutes
        map[key].gymSessions += 1
      }
    })

    state.todos.forEach((todo) => {
      const key = format(parseISO(todo.created_at), 'yyyy-MM-dd')
      if (map[key]) {
        map[key].todosCreated += 1
        if (todo.is_completed) {
          map[key].todosCompleted += 1
        }
      }
    })

    state.happy.forEach((log) => {
      const key = format(parseISO(log.timestamp), 'yyyy-MM-dd')
      if (map[key]) {
        map[key].happyCount += 1
        map[key].moodTotal += log.mood_rating
      }
    })

    const result = Object.values(map).map((entry) => ({
      ...entry,
      moodAvg: entry.happyCount ? entry.moodTotal / entry.happyCount : 0,
    }))

    return result
  }, [state, range])

  return {
    range,
    setRange,
    state,
    refresh,
    loading,
    error,
    todaySummary,
    timeline,
    chartSeries,
  }
}
