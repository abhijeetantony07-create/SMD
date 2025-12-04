import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link, useNavigate } from 'react-router-dom'
import { AuthLayout } from '../components/layouts/AuthLayout'
import { Input } from '../components/ui/Input'
import { Button } from '../components/ui/Button'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const schema = z.object({
  identifier: z.string().min(3, 'Enter your email or mobile number'),
  password: z.string().min(6, 'Password is required'),
})

type FormValues = z.infer<typeof schema>

export const LoginPage = () => {
  const navigate = useNavigate()
  const { signIn } = useAuth()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    try {
      await signIn(values.identifier, values.password)
      toast.success('Welcome back!')
      navigate('/')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <AuthLayout title="Monitor every kilometre." subtitle="Sign in to DriveWise to log fuel, expenses, and servicing reminders across all vehicles.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Email or mobile" placeholder="you@email.com / 415-555-0101" {...register('identifier')} error={errors.identifier?.message} />
        <Input label="Password" type="password" placeholder="•••••••" {...register('password')} error={errors.password?.message} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Signing in…' : 'Sign in'}
        </Button>
        <p className="text-center text-sm text-slate-500">
          New to DriveWise?{' '}
          <Link to="/signup" className="font-semibold text-indigo-600">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
