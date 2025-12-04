import { Fuel, Gauge, Leaf, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'

const optimizations = [
  { icon: Fuel, title: 'Log every full tank', detail: 'Capture odometer, litres, and total price for precise km/L.' },
  { icon: Gauge, title: 'Watch fuel density', detail: 'Best petrol range: 730–770 kg/m³ at 15°C. Off-spec fuel hurts mileage.' },
  { icon: Leaf, title: 'Drive smoother', detail: 'Maintain tyre pressure, avoid harsh acceleration, and combine short trips.' },
]

export const OnboardingPage = () => {
  const { completeOnboarding } = useAuth()
  const navigate = useNavigate()

  const handleContinue = async () => {
    await completeOnboarding()
    navigate('/vehicles', { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 rounded-3xl bg-white px-6 py-10 shadow-xl">
      <div className="space-y-3">
        <p className="text-sm uppercase tracking-[0.3em] text-indigo-500">DriveWise</p>
        <h1 className="text-3xl font-bold text-slate-900">Optimise every litre and rupee.</h1>
        <p className="text-lg text-slate-500">Upload screenshots or type readings to unlock mileage analytics, cost-per-kilometre, and proactive service reminders.</p>
      </div>
      <div className="rounded-3xl bg-slate-50 p-6">
        <p className="text-xs uppercase tracking-[0.3em] text-slate-500">Fuel density intel</p>
        <p className="mt-2 text-slate-700">
          Petrol is healthiest between <span className="font-semibold text-slate-900">730–770 kg/m³ at 15°C</span>. Anything lower indicates adulteration. Log the density every time you fill to instantly flag bad pumps.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {optimizations.map((item) => (
          <div key={item.title} className="flex flex-col gap-2 rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-indigo-500 shadow-lg">
              <item.icon className="h-5 w-5" />
            </div>
            <p className="text-base font-semibold text-slate-900">{item.title}</p>
            <p className="text-sm text-slate-500">{item.detail}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-4 rounded-2xl bg-indigo-50/80 p-6 text-indigo-900">
        <div className="flex items-center gap-3 text-lg font-semibold">
          <Sparkles className="h-6 w-6" /> Ready to add your first vehicle?
        </div>
        <p className="text-sm text-indigo-800">DriveWise keeps every log synced through Supabase so you can update from any device.</p>
        <Button size="lg" onClick={handleContinue}>
          Add Your First Vehicle
        </Button>
      </div>
    </div>
  )
}
