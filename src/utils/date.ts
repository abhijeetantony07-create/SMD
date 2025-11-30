import { format, isSameDay, parseISO, differenceInCalendarDays } from 'date-fns'

export const formatTime = (value: string) => format(parseISO(value), 'h:mm a')

export const formatDay = (value: string) => format(parseISO(value), 'MMM d, yyyy')

export const groupByDay = <T extends { timestamp: string }>(items: T[]) => {
  return items.reduce<Record<string, T[]>>((acc, item) => {
    const key = format(parseISO(item.timestamp), 'yyyy-MM-dd')
    acc[key] = acc[key] ?? []
    acc[key].push(item)
    return acc
  }, {})
}

export const inRange = (dateISO: string, start: Date, end: Date) => {
  const date = parseISO(dateISO)
  return date >= start && date <= end
}

export const isToday = (dateISO: string) => isSameDay(parseISO(dateISO), new Date())

export const daysBetween = (startISO: string, endISO: string) => {
  return differenceInCalendarDays(parseISO(endISO), parseISO(startISO))
}
