import { format } from 'date-fns'
import { TimelineItem } from '../../types/tracker'
import { Card } from '../ui/Card'
import { Badge } from '../ui/Badge'

const toneMap = {
  fuel: 'success',
  expense: 'warning',
} as const

interface TimelineProps {
  items: TimelineItem[]
}

export const Timeline = ({ items }: TimelineProps) => (
  <Card title="Latest activity">
    {items.length === 0 ? (
      <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
        Add a fuel or expense log to populate this stream.
      </div>
    ) : (
      <ol className="space-y-4">
        {items.map((item) => (
          <li key={item.id} className="flex gap-4">
            <div className="text-xs font-semibold text-slate-400">
              <p>{format(new Date(item.timestamp), 'MMM d')}</p>
              <p>{format(new Date(item.timestamp), 'p')}</p>
            </div>
            <div className="flex flex-1 items-center gap-3 rounded-2xl border border-slate-100 px-4 py-3">
              <Badge tone={toneMap[item.type]}>{item.type === 'fuel' ? 'Fuel' : 'Expense'}</Badge>
              <div className="flex flex-1 flex-col">
                <div className="flex items-center justify-between text-sm font-semibold">
                  <p className="text-slate-900">{item.title}</p>
                  {item.amount != null && <p className="text-slate-900">₹{item.amount.toFixed(0)}</p>}
                </div>
                {item.description && <p className="text-xs text-slate-500">{item.description}</p>}
              </div>
            </div>
          </li>
        ))}
      </ol>
    )}
  </Card>
)
