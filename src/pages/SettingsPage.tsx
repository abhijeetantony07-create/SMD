import { useAuth } from '../context/AuthContext'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { supabase } from '../lib/supabaseClient'
import toast from 'react-hot-toast'

export const SettingsPage = () => {
  const { profile } = useAuth()

  const sendResetLink = async () => {
    if (!profile?.email) return
    const { error } = await supabase.auth.resetPasswordForEmail(profile.email, { redirectTo: `${window.location.origin}/login` })
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Password reset email sent')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Control account security, servicing reminders, and system preferences.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Profile">
          <dl className="space-y-2 text-sm text-slate-600">
            <div className="flex justify-between">
              <dt>Name</dt>
              <dd className="font-semibold text-slate-900">{profile?.full_name}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Email</dt>
              <dd className="font-semibold text-slate-900">{profile?.email}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Mobile</dt>
              <dd className="font-semibold text-slate-900">{profile?.phone}</dd>
            </div>
          </dl>
          <Button className="mt-4" variant="secondary" onClick={sendResetLink}>
            Send password reset link
          </Button>
        </Card>
        <Card title="Reminder engine">
          <p className="text-sm text-slate-600">
            Configure reminders per vehicle from the dashboard. We support dual triggers: calendar (every N months) and odometer (every N km).
            When both are active, whichever comes first fires the alert.
          </p>
          <p className="mt-4 text-xs text-slate-500">
            Tip: update the last service date and odometer inside the reminder modal immediately after servicing.
          </p>
        </Card>
      </div>

      <Card title="Data preferences">
        <p className="text-sm text-slate-600">
          DriveWise stores vehicle telemetry inside your own Supabase project so you control access. Visit the Export tab to download
          offline backups or move data between workspaces.
        </p>
      </Card>
    </div>
  )
}
