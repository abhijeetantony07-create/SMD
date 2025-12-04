import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { recordExpenseLog } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'

const schema = z.object({
  expense_date: z.string().min(8, 'Date is required'),
  odometer: z
    .preprocess((value) => (value === '' || value === null ? undefined : value), z.coerce.number().min(0).optional()),
  category: z.enum(['maintenance', 'toll', 'parking', 'insurance', 'other']),
  cost: z.coerce.number().positive('Enter the amount'),
  notes: z.string().optional(),
})

interface ExpenseFormProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  vehicleId?: string | null
  onCreated?: () => void
}

type FormValues = z.infer<typeof schema>

const categoryOptions = [
  { label: 'Maintenance / servicing', value: 'maintenance' },
  { label: 'Toll', value: 'toll' },
  { label: 'Parking', value: 'parking' },
  { label: 'Insurance', value: 'insurance' },
  { label: 'Miscellaneous', value: 'other' },
]

export const ExpenseForm = ({ isOpen, onClose, userId, vehicleId, onCreated }: ExpenseFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { expense_date: new Date().toISOString().slice(0, 10), category: 'maintenance' },
  })

  useEffect(() => {
    if (!isOpen) {
      reset({ expense_date: new Date().toISOString().slice(0, 10), category: 'maintenance' })
    }
  }, [isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    if (!vehicleId) {
      toast.error('Select a vehicle first')
      return
    }
    try {
      await recordExpenseLog({
        user_id: userId,
        vehicle_id: vehicleId,
        expense_date: new Date(values.expense_date).toISOString(),
        odometer: values.odometer ?? null,
        category: values.category,
        cost: Number(values.cost),
        notes: values.notes ?? null,
      })
      toast.success('Expense added')
      onCreated?.()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Log maintenance / other expense"
      description="Track every rupee spent outside fuel to calculate cost per km."
      widthClass="max-w-2xl"
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Date" type="date" {...register('expense_date')} error={errors.expense_date?.message} />
          <Input label="Odometer (optional)" type="number" {...register('odometer')} error={errors.odometer?.message} />
          <Select label="Category" {...register('category')} options={categoryOptions} />
          <Input label="Cost (₹)" type="number" step="0.01" {...register('cost')} error={errors.cost?.message} />
        </div>
        <Textarea label="Notes" rows={3} placeholder="What was serviced / replaced?" {...register('notes')} error={errors.notes?.message} />
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !vehicleId}>
            {isSubmitting ? 'Saving…' : 'Save expense'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
