import { Outlet, NavLink } from 'react-router-dom'
import { Gauge, LineChart, Car, Download, Settings, CalendarRange, LogOut } from 'lucide-react'
import { Button } from '../ui/Button'
import { useAuth } from '../../context/AuthContext'

const navItems = [
  { to: '/', label: 'Dashboard', icon: Gauge },
  { to: '/reports', label: 'Reports', icon: LineChart },
  { to: '/vehicles', label: 'Vehicles', icon: Car },
  { to: '/export', label: 'Backup', icon: Download },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export const AppLayout = () => {
  const { signOut, profile } = useAuth()

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-72 flex-shrink-0 flex-col border-r border-slate-200 bg-white p-6 lg:flex">
        <div className="flex items-center gap-2 text-indigo-600">
          <Gauge className="h-6 w-6" />
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-400">DriveWise</p>
            <p className="text-xl font-bold text-slate-900">Garage</p>
          </div>
        </div>
        <nav className="mt-10 flex flex-col gap-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                  isActive ? 'bg-indigo-50 text-indigo-600' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
              end
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3 rounded-3xl bg-slate-50 p-4">
          <p className="text-xs uppercase tracking-wide text-slate-500">Today</p>
          <p className="text-sm font-semibold text-slate-900">{new Intl.DateTimeFormat(undefined, { dateStyle: 'full' }).format(new Date())}</p>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <CalendarRange className="h-4 w-4" /> Keep fluids full & tyres inflated.
          </div>
        </div>
        <Button variant="ghost" className="mt-6 justify-start gap-3 text-slate-500" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </Button>
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="flex flex-wrap items-center gap-4 border-b border-slate-200 bg-white px-4 py-4 sm:px-8">
          <div>
            <p className="text-sm text-slate-500">Welcome back</p>
            <p className="text-xl font-semibold text-slate-900">{profile?.full_name ?? 'DriveWise Pilot'}</p>
          </div>
          <div className="ml-auto flex items-center gap-3 rounded-2xl bg-slate-100 px-4 py-2 text-sm">
            <span className="font-medium text-slate-700">{profile?.email}</span>
          </div>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
