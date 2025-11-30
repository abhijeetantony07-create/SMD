import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import toast from 'react-hot-toast'
import { insertCigaretteLog } from '../../services/trackerService'

const schema = z.object({
  timestamp: z.string(),
  count: z.coerce.number().min(1, 'Minimum 1 cigarette'),
  comment: z.string().optional(),
})

interface Props {
  isOpen: boolean
  onClose: () => void
  userId: string
  onCreated: () => void | Promise<void>
}

export const CigaretteForm = ({ isOpen, onClose, userId, onCreated }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      timestamp: new Date().toISOString().slice(0, 16),
      count: 1,
    },
  })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await insertCigaretteLog({
        user_id: userId,
        timestamp: new Date(values.timestamp).toISOString(),
        count: values.count,
        comment: values.comment,
      })
      toast.success('Cigarette logged')
      reset({ count: 1, timestamp: new Date().toISOString().slice(0, 16), comment: '' })
      await onCreated()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Log a cigarette" description="Track every smoke for better awareness.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="When did it happen?" type="datetime-local" {...register('timestamp')} error={errors.timestamp?.message} />
        <Input label="How many?" type="number" min={1} {...register('count')} error={errors.count?.message} />
        <Textarea label="Comment" placeholder="Context or craving" {...register('comment')} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save log'}
        </Button>
      </form>
    </Modal>
  )
}
