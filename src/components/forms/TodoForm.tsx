import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { createTodo } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const schema = z.object({
  title: z.string().min(2, 'Add a descriptive task'),
})

interface Props {
  isOpen: boolean
  onClose: () => void
  userId: string
  onCreated: () => void | Promise<void>
}

export const TodoForm = ({ isOpen, onClose, userId, onCreated }: Props) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof schema>>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: z.infer<typeof schema>) => {
    try {
      await createTodo({
        user_id: userId,
        title: values.title,
        is_completed: false,
        completed_at: null,
      })
      toast.success('Task created')
      reset()
      await onCreated()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add to-do" description="Stay focused with clear goals.">
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Task" placeholder="E.g. Meal prep" {...register('title')} error={errors.title?.message} />
        <Button type="submit" block disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : 'Save task'}
        </Button>
      </form>
    </Modal>
  )
}
