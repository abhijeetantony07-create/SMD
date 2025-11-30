import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { insertWaterLog } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'

const schema = z.object({
  timestamp: z.string(),
  amount_ml: z.coerce.number().min(50, 'At least 50ml'),
  comment: z.string().optional(),
})

interface Props {
  isOpen: boolean
  onClose: () => void
  userId: string
  onCreated: () => void | Promise<void>
}

export const WaterForm = ({ isOpen, onClose, userId, onCreated }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      timestamp: new Date().toISOString().slice(0, 16),
      amount_ml: 250,
    },
  })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await insertWaterLog({
        user_id: userId,
        timestamp: new Date(values.timestamp).toISOString(),
        amount_ml: values.amount_ml,
        comment: values.comment,
      })
      toast.success('Hydration logged')
      reset({ amount_ml: 250, timestamp: new Date().toISOString().slice(0, 16), comment: '' })
      await onCreated()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add water" description="Keep up with your hydration goal.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Timestamp" type="datetime-local" {...register('timestamp')} error={errors.timestamp?.message} />
        <Input label="Amount (ml)" type="number" step={50} {...register('amount_ml')} error={errors.amount_ml?.message} />
        <Textarea label="Comment" placeholder="How did you feel?" {...register('comment')} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save log'}
        </Button>
      </form>
    </Modal>
  )
}
