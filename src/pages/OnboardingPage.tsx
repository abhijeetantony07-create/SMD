import { CheckCircle2, Cigarette, Dumbbell, GlassWater, ListTodo, Smile } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

const steps = [
  { icon: Cigarette, title: 'Cigarette log', description: 'Track each smoke, add comments, and see daily totals + reduction charts.' },
  { icon: GlassWater, title: 'Water intake', description: 'Quick add +250ml, track hydration trends, and stay on pace every day.' },
  { icon: Dumbbell, title: 'Gym sessions', description: 'Log duration, activity type, and see weekly adherence + total minutes.' },
  { icon: ListTodo, title: 'To-do momentum', description: 'Create tasks, mark them done, and understand productivity streaks.' },
  { icon: Smile, title: 'Happy me time', description: 'Remember the moments that made you smile and watch your mood trends.' },
]

export const OnboardingPage = () => {
  const { completeOnboarding } = useAuth()

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8 rounded-3xl bg-white px-6 py-10 shadow-xl">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.3em] text-indigo-500">Start strong</p>
        <h1 className="text-3xl font-bold text-slate-900">Your personal habit control center</h1>
        <p className="text-lg text-slate-500">Learn what you can track in HabitFlow. You can update settings anytime in your profile.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {steps.map((step) => (
          <div key={step.title} className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-500 shadow-lg">
              <step.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-base font-semibold text-slate-900">{step.title}</p>
              <p className="text-sm text-slate-500">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 rounded-2xl bg-indigo-50 p-6 text-indigo-900">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <CheckCircle2 className="h-6 w-6" /> You are moments away from a beautiful analytics dashboard.
        </div>
        <p className="text-sm text-indigo-700">Tap below to enter your control room. You can always revisit onboarding guidance from Settings.</p>
        <Button size="lg" onClick={completeOnboarding}>
          Finish onboarding
        </Button>
      </div>
    </div>
  )
}
