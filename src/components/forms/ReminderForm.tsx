import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { ReminderSetting } from '../../types/tracker'
import { upsertReminderSetting } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'

const preprocessOptionalNumber = <T extends z.ZodNumber>(numberSchema: T) =>
  z.preprocess((value) => (value === '' || value === null ? undefined : value), numberSchema.optional())

const schema = z.object({
  remind_every_months: preprocessOptionalNumber(z.coerce.number().min(1).max(24)),
  remind_every_km: preprocessOptionalNumber(z.coerce.number().min(500).max(50000)),
  last_service_date: z.string().optional(),
  last_service_odometer: preprocessOptionalNumber(z.coerce.number().min(0)),
})

interface ReminderFormProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  vehicleId: string
  initialValues?: ReminderSetting | null
  onSaved?: () => void
}

type FormValues = z.infer<typeof schema>

export const ReminderForm = ({ isOpen, onClose, userId, vehicleId, initialValues, onSaved }: ReminderFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (!isOpen) return
    if (initialValues) {
      reset({
        remind_every_months: initialValues.remind_every_months ?? undefined,
        remind_every_km: initialValues.remind_every_km ?? undefined,
        last_service_date: initialValues.last_service_date ?? undefined,
        last_service_odometer: initialValues.last_service_odometer ?? undefined,
      })
    } else {
      reset({})
    }
  }, [initialValues, isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    if (!values.remind_every_months && !values.remind_every_km) {
      toast.error('Provide a month or kilometer interval for reminders')
      return
    }
    try {
      await upsertReminderSetting({
        id: initialValues?.id,
        user_id: userId,
        vehicle_id: vehicleId,
        remind_every_months: values.remind_every_months ?? null,
        remind_every_km: values.remind_every_km ?? null,
        last_service_date: values.last_service_date ?? null,
        last_service_odometer: values.last_service_odometer ?? null,
      })
      toast.success('Reminder updated')
      onSaved?.()
      onClose()
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Servicing reminders"
      description="DriveWise can notify you based on time and kilometer intervals."
      widthClass="max-w-xl"
    >
      <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Remind every N months" type="number" {...register('remind_every_months')} error={errors.remind_every_months?.message} />
          <Input label="Remind every N km" type="number" {...register('remind_every_km')} error={errors.remind_every_km?.message} />
          <Input label="Last service date" type="date" {...register('last_service_date')} error={errors.last_service_date?.message} />
          <Input label="Last service odometer" type="number" {...register('last_service_odometer')} error={errors.last_service_odometer?.message} />
        </div>
        <div className="flex justify-end gap-3">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Save preferences'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
