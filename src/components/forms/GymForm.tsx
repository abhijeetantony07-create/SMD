import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { insertGymLog } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'

const schema = z.object({
  timestamp: z.string(),
  duration_minutes: z.coerce.number().min(5, 'Minimum 5 minutes'),
  activity_type: z.string().min(2, 'Select activity'),
  comment: z.string().optional(),
})

const activityOptions = [
  { label: 'Strength training', value: 'Strength training' },
  { label: 'Cardio', value: 'Cardio' },
  { label: 'HIIT', value: 'HIIT' },
  { label: 'Yoga / Mobility', value: 'Yoga / Mobility' },
  { label: 'Sports', value: 'Sports' },
]

interface Props {
  isOpen: boolean
  onClose: () => void
  userId: string
  onCreated: () => void | Promise<void>
}

export const GymForm = ({ isOpen, onClose, userId, onCreated }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      timestamp: new Date().toISOString().slice(0, 16),
      duration_minutes: 45,
      activity_type: activityOptions[0].value,
    },
  })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await insertGymLog({
        user_id: userId,
        timestamp: new Date(values.timestamp).toISOString(),
        duration_minutes: values.duration_minutes,
        activity_type: values.activity_type,
        comment: values.comment,
      })
      toast.success('Gym session logged')
      reset({
        timestamp: new Date().toISOString().slice(0, 16),
        duration_minutes: 45,
        activity_type: activityOptions[0].value,
        comment: '',
      })
      await onCreated()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Track gym session" description="Capture duration + activity type.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Timestamp" type="datetime-local" {...register('timestamp')} error={errors.timestamp?.message} />
        <Input label="Duration (minutes)" type="number" step={5} {...register('duration_minutes')} error={errors.duration_minutes?.message} />
        <Select label="Activity" options={activityOptions} {...register('activity_type')} error={errors.activity_type?.message} />
        <Textarea label="Comment" placeholder="How did it feel?" {...register('comment')} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save session'}
        </Button>
      </form>
    </Modal>
  )
}
