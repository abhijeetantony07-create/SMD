/* eslint-disable react-refresh/only-export-components */
import { createContext, ReactNode, useContext, useEffect, useState } from 'react'
import { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabaseClient'
import { Profile } from '../types/tracker'
import { fetchProfile, saveProfile } from '../services/trackerService'

interface AuthContextValue {
  session: Session | null
  loading: boolean
  profile: Profile | null
  signIn: (identifier: string, password: string) => Promise<void>
  signUp: (payload: { fullName: string; email: string; phone: string; password: string }) => Promise<void>
  signOut: () => Promise<void>
  completeOnboarding: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      const {
        data: { session: initialSession },
      } = await supabase.auth.getSession()
      setSession(initialSession)
      setLoading(false)
    }
    init()

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => {
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const loadProfile = async () => {
      if (!session?.user.id) {
        setProfile(null)
        return
      }
      try {
        const dbProfile = await fetchProfile(session.user.id)
        setProfile(dbProfile)
      } catch (error) {
        console.warn('No profile yet', error)
        setProfile(null)
      }
    }
    loadProfile()
  }, [session])

  const signIn = async (identifier: string, password: string) => {
    let email = identifier
    if (!identifier.includes('@')) {
      const { data, error } = await supabase.from('profiles').select('email').eq('phone', identifier).maybeSingle()
      if (error || !data?.email) {
        throw new Error('We could not find an account with that mobile number')
      }
      email = data.email
    }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error
  }

  const signUp = async ({ fullName, email, phone, password }: { fullName: string; email: string; phone: string; password: string }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
        },
      },
    })
    if (error) throw error
    const userId = data.user?.id
    if (!userId) return
    await saveProfile({
      id: userId,
      full_name: fullName,
      email,
      phone,
      onboarding_complete: false,
      created_at: new Date().toISOString(),
    } as Profile)
    const profileRecord = await fetchProfile(userId)
    setProfile(profileRecord)
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setProfile(null)
  }

  const completeOnboarding = async () => {
    if (!session?.user.id) return
    await saveProfile({
      id: session.user.id,
      onboarding_complete: true,
    } as Profile)
    const profileRecord = await fetchProfile(session.user.id)
    setProfile(profileRecord)
  }

  return (
    <AuthContext.Provider value={{ session, loading, profile, signIn, signUp, signOut, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
