import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Spinner } from '../feedback/Spinner'

interface ProtectedRouteProps {
  requireOnboardingComplete?: boolean
}

export const ProtectedRoute = ({ requireOnboardingComplete = true }: ProtectedRouteProps) => {
  const { session, loading, profile } = useAuth()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Spinner label="Preparing your dashboard" />
      </div>
    )
  }

  if (!session) {
    return <Navigate to="/login" replace />
  }

  if (requireOnboardingComplete && profile && !profile.onboarding_complete) {
    return <Navigate to="/onboarding" replace />
  }

  if (!requireOnboardingComplete && profile?.onboarding_complete) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
