import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { AuthLayout } from '../components/layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import toast from 'react-hot-toast'

const schema = z.object({
  email: z.string().email('Enter the email for your account'),
})

export const ForgotPasswordPage = () => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<{ email: string }>({ resolver: zodResolver(schema) })

  const onSubmit = async ({ email }: { email: string }) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      })
      if (error) throw error
      toast.success('Check your inbox for a password reset link')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <AuthLayout title="Reset access" subtitle="We will email you a secure DriveWise reset link.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Email" placeholder="you@email.com" {...register('email')} error={errors.email?.message} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Sending…' : 'Send reset link'}
        </Button>
        <p className="text-center text-sm text-slate-500">
          Remembered it?{' '}
          <Link to="/login" className="font-semibold text-indigo-600">
            Go back to login
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
