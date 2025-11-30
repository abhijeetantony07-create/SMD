import { CigaretteLog, GymLog, HappyLog, TodoItem, WaterLog } from '../../types/tracker'
import { Card } from '../ui/Card'
import { Button } from '../ui/Button'
import { formatTime } from '../../utils/date'
import { CheckCircle2, Circle, Dumbbell, Flame, GlassWater, Smile } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  cigarettes: CigaretteLog[]
  water: WaterLog[]
  gym: GymLog[]
  todos: TodoItem[]
  happy: HappyLog[]
  onAddCigarette: () => void
  onAddWater: () => void
  onQuickWater: (amount: number) => void
  onAddGym: () => void
  onAddTodo: () => void
  onToggleTodo: (todoId: string, current: boolean) => Promise<void>
  onAddHappy: () => void
}

export const TrackerPanels = ({
  cigarettes,
  water,
  gym,
  todos,
  happy,
  onAddCigarette,
  onAddWater,
  onQuickWater,
  onAddGym,
  onAddTodo,
  onToggleTodo,
  onAddHappy,
}: Props) => {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <Card title="Cigarette log" action={<Button size="sm" onClick={onAddCigarette}>Add</Button>}>
        <div className="space-y-3">
          {cigarettes.slice(0, 4).map((log) => (
            <div key={log.id} className="flex items-center justify-between rounded-2xl bg-rose-50 px-4 py-3 text-rose-600">
              <div className="flex items-center gap-3">
                <Flame className="h-5 w-5" />
                <div>
                  <p className="text-sm font-semibold">{log.count} cig</p>
                  <p className="text-xs text-rose-400">{formatTime(log.timestamp)}</p>
                </div>
              </div>
              {log.comment && <span className="text-xs text-rose-400">{log.comment}</span>}
            </div>
          ))}
          {cigarettes.length === 0 && <p className="text-sm text-slate-500">No entries yet today.</p>}
        </div>
      </Card>
      <Card
        title="Water intake"
        action={
          <div className="flex gap-2">
            <Button size="sm" variant="secondary" onClick={() => onQuickWater(250)}>
              +250ml
            </Button>
            <Button size="sm" onClick={onAddWater}>
              Add
            </Button>
          </div>
        }
      >
        <div className="space-y-3">
          {water.slice(0, 4).map((log) => (
            <div key={log.id} className="flex items-center justify-between rounded-2xl bg-sky-50 px-4 py-3 text-sky-600">
              <div className="flex items-center gap-3">
                <GlassWater className="h-5 w-5" />
                <div>
                  <p className="text-sm font-semibold">{log.amount_ml} ml</p>
                  <p className="text-xs text-sky-400">{formatTime(log.timestamp)}</p>
                </div>
              </div>
              {log.comment && <span className="text-xs text-sky-400">{log.comment}</span>}
            </div>
          ))}
          {water.length === 0 && <p className="text-sm text-slate-500">Quick add your first glass.</p>}
        </div>
      </Card>
      <Card title="Gym" action={<Button size="sm" onClick={onAddGym}>Add</Button>}>
        <div className="space-y-3">
          {gym.slice(0, 4).map((log) => (
            <div key={log.id} className="flex items-center gap-3 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-600">
              <Dumbbell className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">{log.activity_type}</p>
                <p className="text-xs text-emerald-400">
                  {log.duration_minutes} min · {formatTime(log.timestamp)}
                </p>
              </div>
            </div>
          ))}
          {gym.length === 0 && <p className="text-sm text-slate-500">Log your next workout.</p>}
        </div>
      </Card>
      <Card title="To-do list" action={<Button size="sm" onClick={onAddTodo}>Add</Button>}>
        <div className="space-y-3">
          {todos.slice(0, 6).map((todo) => (
            <button
              key={todo.id}
              onClick={() => onToggleTodo(todo.id, !todo.is_completed)}
              className={clsx(
                'flex w-full items-center gap-3 rounded-2xl border px-3 py-3 text-left text-sm transition',
                todo.is_completed
                  ? 'border-emerald-100 bg-emerald-50 text-emerald-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-indigo-200',
              )}
            >
              {todo.is_completed ? <CheckCircle2 className="h-4 w-4" /> : <Circle className="h-4 w-4" />}
              {todo.title}
            </button>
          ))}
          {todos.length === 0 && <p className="text-sm text-slate-500">Add tasks for today.</p>}
        </div>
      </Card>
      <Card title="Happy me time" action={<Button size="sm" onClick={onAddHappy}>Add</Button>} className="md:col-span-2">
        <div className="space-y-3">
          {happy.slice(0, 5).map((log) => (
            <div key={log.id} className="flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-amber-700">
              <Smile className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">{log.activity_title}</p>
                <p className="text-xs text-amber-500">
                  Mood {log.mood_rating}/5 · {formatTime(log.timestamp)}
                </p>
                {log.comment && <p className="text-xs text-amber-600">{log.comment}</p>}
              </div>
            </div>
          ))}
          {happy.length === 0 && <p className="text-sm text-slate-500">Capture a joyful moment.</p>}
        </div>
      </Card>
    </div>
  )
}
