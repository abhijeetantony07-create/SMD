import { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Fuel } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
}

export const AuthLayout = ({ title, subtitle, children }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16 md:flex-row md:items-center">
        <div className="flex-1 text-white">
          <div className="flex items-center gap-2 text-indigo-300">
            <Fuel className="h-5 w-5" />
            <span className="text-sm tracking-widest">DRIVEWISE</span>
          </div>
          <h1 className="mt-6 text-4xl font-bold leading-tight">{title}</h1>
          <p className="mt-4 text-lg text-slate-300">{subtitle}</p>
          <div className="mt-8 grid gap-6 rounded-3xl border border-white/10 p-6 backdrop-blur">
            <div>
              <p className="text-sm text-slate-400">What you can track</p>
              <p className="text-lg font-semibold">Fuel fill-ups · Expenses · Mileage · Service reminders</p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm text-slate-300">
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Full tank method</p>
                <p>Upload receipts or enter odometers for km/L accuracy.</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-slate-500">Security</p>
                <p>Supabase auth + row-level privacy. Your data, your control.</p>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 rounded-3xl bg-white p-8 shadow-2xl">
          <div className="mb-6 flex justify-between text-sm text-slate-500">
            <span>Need help?</span>
            <Link to="/forgot-password" className="font-semibold text-indigo-600 hover:text-indigo-500">
              Reset password
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
