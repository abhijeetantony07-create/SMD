import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import { insertHappyLog } from '../../services/trackerService'

const schema = z.object({
  timestamp: z.string(),
  activity_title: z.string().min(2, 'What made you happy?'),
  mood_rating: z.coerce.number().min(1).max(5),
  comment: z.string().optional(),
})

interface Props {
  isOpen: boolean
  onClose: () => void
  userId: string
  onCreated: () => void | Promise<void>
}

export const HappyMeForm = ({ isOpen, onClose, userId, onCreated }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      timestamp: new Date().toISOString().slice(0, 16),
      mood_rating: 4,
    },
  })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await insertHappyLog({
        user_id: userId,
        timestamp: new Date(values.timestamp).toISOString(),
        activity_title: values.activity_title,
        mood_rating: values.mood_rating,
        comment: values.comment,
      })
      toast.success('Happy moment saved')
      reset({ activity_title: '', comment: '', mood_rating: 4, timestamp: new Date().toISOString().slice(0, 16) })
      await onCreated()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log happy me time" description="Celebrate positivity and track mood trends.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Timestamp" type="datetime-local" {...register('timestamp')} error={errors.timestamp?.message} />
        <Input label="Activity" placeholder="Sunset walk" {...register('activity_title')} error={errors.activity_title?.message} />
        <Input
          label="Mood rating (1-5)"
          type="number"
          min={1}
          max={5}
          {...register('mood_rating')}
          error={errors.mood_rating?.message}
        />
        <Textarea label="Comment" placeholder="How did it boost your mood?" {...register('comment')} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save entry'}
        </Button>
      </form>
    </Modal>
  )
}
