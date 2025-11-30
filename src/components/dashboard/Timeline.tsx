import { TimelineItem } from '../../types/tracker'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'
import { formatTime, formatDay } from '../../utils/date'

const toneMap = {
  cigarette: 'danger',
  water: 'neutral',
  gym: 'success',
  todo: 'neutral',
  happy: 'warning',
} as const

interface TimelineProps {
  items: TimelineItem[]
}

export const Timeline = ({ items }: TimelineProps) => {
  return (
    <Card title="Today’s timeline" className="col-span-12 lg:col-span-7">
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
          Nothing logged yet today. Add an activity to populate this timeline.
        </div>
      ) : (
        <ol className="space-y-4">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4">
              <div className="text-xs font-semibold text-slate-400">
                <p>{formatDay(item.timestamp)}</p>
                <p>{formatTime(item.timestamp)}</p>
              </div>
              <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-100 px-4 py-3">
                <Badge tone={toneMap[item.type]}> {item.type.toUpperCase()} </Badge>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                  {item.detail && <p className="text-xs text-slate-500">{item.detail}</p>}
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}
