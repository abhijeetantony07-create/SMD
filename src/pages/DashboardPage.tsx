import { useState } from 'react'
import { Button } from '../components/ui/Button'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { TrackerPanels } from '../components/dashboard/TrackerPanels'
import { Timeline } from '../components/dashboard/Timeline'
import { ChartsSection } from '../components/dashboard/ChartsSection'
import { useTrackerData } from '../hooks/useTrackerData'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/feedback/Spinner'
import { CigaretteForm } from '../components/forms/CigaretteForm'
import { WaterForm } from '../components/forms/WaterForm'
import { GymForm } from '../components/forms/GymForm'
import { TodoForm } from '../components/forms/TodoForm'
import { HappyMeForm } from '../components/forms/HappyMeForm'
import { insertWaterLog, toggleTodoStatus } from '../services/trackerService'
import toast from 'react-hot-toast'

export const DashboardPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const tracker = useTrackerData(userId ?? undefined)
  const [modal, setModal] = useState<null | 'cigarette' | 'water' | 'gym' | 'todo' | 'happy'>(null)

  if (!userId) {
    return null
  }

  const handleQuickWater = async (amount: number) => {
    try {
      await insertWaterLog({
        user_id: userId,
        timestamp: new Date().toISOString(),
        amount_ml: amount,
        comment: 'Quick add',
      })
      toast.success(`+${amount}ml added`)
      tracker.refresh()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  const handleToggleTodo = async (id: string, next: boolean) => {
    try {
      await toggleTodoStatus(id, next)
      tracker.refresh()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Today’s dashboard</h1>
          <p className="text-sm text-slate-500">Log new activity, then explore insights below.</p>
        </div>
        <Button className="ml-auto" onClick={() => tracker.refresh()}>
          Refresh data
        </Button>
      </div>

      {tracker.loading ? (
        <div className="rounded-3xl bg-white py-16">
          <Spinner label="Fetching your latest activity" />
        </div>
      ) : (
        <>
          <SummaryCards todaySummary={tracker.todaySummary} />
          <TrackerPanels
            cigarettes={tracker.state.cigarettes}
            water={tracker.state.water}
            gym={tracker.state.gym}
            todos={tracker.state.todos}
            happy={tracker.state.happy}
            onAddCigarette={() => setModal('cigarette')}
            onAddWater={() => setModal('water')}
            onQuickWater={handleQuickWater}
            onAddGym={() => setModal('gym')}
            onAddTodo={() => setModal('todo')}
            onToggleTodo={handleToggleTodo}
            onAddHappy={() => setModal('happy')}
          />
          <div className="grid gap-4 lg:grid-cols-12">
            <Timeline items={tracker.timeline.slice(0, 6)} />
            <div className="col-span-12 lg:col-span-5">
              <ChartsSection chartSeries={tracker.chartSeries.slice(-14)} />
            </div>
          </div>
        </>
      )}

      <CigaretteForm
        isOpen={modal === 'cigarette'}
        onClose={() => setModal(null)}
        userId={userId}
        onCreated={tracker.refresh}
      />
      <WaterForm isOpen={modal === 'water'} onClose={() => setModal(null)} userId={userId} onCreated={tracker.refresh} />
      <GymForm isOpen={modal === 'gym'} onClose={() => setModal(null)} userId={userId} onCreated={tracker.refresh} />
      <TodoForm isOpen={modal === 'todo'} onClose={() => setModal(null)} userId={userId} onCreated={tracker.refresh} />
      <HappyMeForm isOpen={modal === 'happy'} onClose={() => setModal(null)} userId={userId} onCreated={tracker.refresh} />
    </div>
  )
}
