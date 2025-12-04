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
  fullName: z.string().min(2, 'Enter your name'),
  email: z.string().email('Enter a valid email'),
  phone: z.string().min(7, 'Add your mobile number'),
  password: z.string().min(6, 'Minimum 6 characters'),
})

type FormValues = z.infer<typeof schema>

export const SignupPage = () => {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormValues) => {
    try {
      await signUp(values)
      toast.success('Account created! Please verify your inbox if required.')
      navigate('/onboarding')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <AuthLayout
      title="Build your DriveWise garage."
      subtitle="Sign up to track mileage, rupee-per-kilometre, and maintenance reminders for every vehicle you own."
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Full name" placeholder="Taylor Swift" {...register('fullName')} error={errors.fullName?.message} />
        <Input label="Work email" placeholder="taylor@team.com" {...register('email')} error={errors.email?.message} />
        <Input label="Mobile" placeholder="(415) 555-0101" {...register('phone')} error={errors.phone?.message} />
        <Input label="Password" type="password" placeholder="•••••••" {...register('password')} error={errors.password?.message} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Creating account…' : 'Create your account'}
        </Button>
        <p className="text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
