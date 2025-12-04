import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Vehicle } from '../../types/tracker'
import { upsertVehicle } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Button } from '../ui/Button'

const schema = z.object({
  name: z.string().min(2, 'Give your vehicle a name'),
  vehicle_type: z.enum(['car', 'bike', 'other']),
  fuel_type: z.enum(['petrol', 'diesel']),
  initial_odometer: z.coerce.number().min(0, 'Add the current odometer'),
  last_service_date: z.string().optional(),
  last_service_cost: z.preprocess((value) => (value === '' || value === null ? undefined : value), z.coerce.number().optional()),
})

interface VehicleFormProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  initialValues?: Vehicle | null
  onSaved?: () => void
}

type FormValues = z.infer<typeof schema>

const vehicleTypeOptions = [
  { label: 'Car', value: 'car' },
  { label: 'Bike', value: 'bike' },
  { label: 'Other', value: 'other' },
]

const fuelTypeOptions = [
  { label: 'Petrol', value: 'petrol' },
  { label: 'Diesel', value: 'diesel' },
]

export const VehicleForm = ({ isOpen, onClose, userId, initialValues, onSaved }: VehicleFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      vehicle_type: 'car',
      fuel_type: 'petrol',
      initial_odometer: 0,
      last_service_cost: 0,
    },
  })

  useEffect(() => {
    if (!isOpen) return
    if (initialValues) {
      reset({
        name: initialValues.name,
        vehicle_type: initialValues.vehicle_type,
        fuel_type: initialValues.fuel_type,
        initial_odometer: initialValues.initial_odometer,
        last_service_date: initialValues.last_service_date?.slice(0, 10),
        last_service_cost: initialValues.last_service_cost ?? 0,
      })
    } else {
      reset({ name: '', vehicle_type: 'car', fuel_type: 'petrol', initial_odometer: 0, last_service_cost: 0 })
    }
  }, [initialValues, isOpen, reset])

  const onSubmit = async (values: FormValues) => {
    try {
      await upsertVehicle({
        id: initialValues?.id,
        user_id: userId,
        name: values.name,
        vehicle_type: values.vehicle_type,
        fuel_type: values.fuel_type,
        initial_odometer: Number(values.initial_odometer),
        last_service_date: values.last_service_date ? values.last_service_date : null,
        last_service_cost: values.last_service_cost ?? null,
      })
      toast.success(initialValues ? 'Vehicle updated' : 'Vehicle added')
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
      title={initialValues ? 'Edit vehicle' : 'Add vehicle'}
      description="We use these details to power your mileage, reminders, and cost analytics."
      widthClass="max-w-2xl"
    >
      <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Vehicle name" placeholder="Family Car" {...register('name')} error={errors.name?.message} />
        <Select label="Vehicle type" {...register('vehicle_type')} options={vehicleTypeOptions} />
        <Select label="Fuel type" {...register('fuel_type')} options={fuelTypeOptions} />
        <Input label="Current odometer (km)" type="number" {...register('initial_odometer')} error={errors.initial_odometer?.message} />
        <Input
          label="Last servicing date"
          type="date"
          {...register('last_service_date')}
          helperText="Optional – helps reminders"
          error={errors.last_service_date?.message}
        />
        <Input label="Last servicing cost (₹)" type="number" step="0.01" {...register('last_service_cost')} error={errors.last_service_cost?.message} />
        <div className="md:col-span-2 flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : initialValues ? 'Save changes' : 'Create vehicle'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
