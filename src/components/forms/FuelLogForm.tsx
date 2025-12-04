import { ChangeEvent, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { recordFuelLog, uploadReceiptImage } from '../../services/trackerService'
import { Modal } from '../ui/Modal'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { Textarea } from '../ui/Textarea'
import { Button } from '../ui/Button'
import { extractFuelDataFromImage } from '../../utils/ocr'

const schema = z.object({
  fill_date: z.string().min(8, 'Date is required'),
  odometer: z.coerce.number().min(0, 'Enter the odometer'),
  fuel_quantity_l: z.coerce.number().positive('Add fuel quantity in litres'),
  total_price: z.coerce.number().positive('Add total bill amount'),
  unit_price: z.coerce.number().positive('Unit price helps validate data'),
  fuel_density: z.coerce.number().min(650).max(900).optional().or(z.literal('').transform(() => undefined)),
  tank_status: z.enum(['full', 'partial']),
  notes: z.string().optional(),
})

interface FuelLogFormProps {
  isOpen: boolean
  onClose: () => void
  userId: string
  vehicleId?: string | null
  onCreated?: () => void
}

type FormValues = z.infer<typeof schema>

export const FuelLogForm = ({ isOpen, onClose, userId, vehicleId, onCreated }: FuelLogFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      fill_date: new Date().toISOString().slice(0, 10),
      tank_status: 'full',
    },
  })

  const [receipt, setReceipt] = useState<File | null>(null)
  const [ocrSummary, setOcrSummary] = useState<string | null>(null)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [unitManual, setUnitManual] = useState(false)
  const quantity = watch('fuel_quantity_l')
  const totalPrice = watch('total_price')

  useEffect(() => {
    if (!unitManual && quantity && totalPrice) {
      const computed = totalPrice / quantity
      if (Number.isFinite(computed)) {
        setValue('unit_price', Number(computed.toFixed(2)))
      }
    }
  }, [quantity, totalPrice, setValue, unitManual])

  useEffect(() => {
    if (!isOpen) {
      reset({ fill_date: new Date().toISOString().slice(0, 10), tank_status: 'full' })
      setReceipt(null)
      setOcrSummary(null)
      setUnitManual(false)
    }
  }, [isOpen, reset])

  const handleReceiptChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setReceipt(file)
    setOcrSummary('Parsing data…')
    setOcrLoading(true)
    try {
      const result = await extractFuelDataFromImage(file)
      if (result.odometer) setValue('odometer', result.odometer)
      if (result.fuelQuantity) setValue('fuel_quantity_l', Number(result.fuelQuantity.toFixed(2)))
      if (result.totalPrice) setValue('total_price', result.totalPrice)
      if (result.unitPrice) {
        setUnitManual(false)
        setValue('unit_price', Number(result.unitPrice.toFixed(2)))
      }
      if (result.density) setValue('fuel_density', Number(result.density.toFixed(1)))
      setOcrSummary(result.text.slice(0, 160))
    } catch {
      toast.error('Could not extract values from the screenshot')
      setOcrSummary(null)
    } finally {
      setOcrLoading(false)
    }
  }

  const onSubmit = async (values: FormValues) => {
    if (!vehicleId) {
      toast.error('Select a vehicle first')
      return
    }
    try {
      let receiptUrl: string | undefined
      if (receipt) {
        receiptUrl = await uploadReceiptImage(receipt, userId)
      }
      await recordFuelLog({
        user_id: userId,
        vehicle_id: vehicleId,
        fill_date: new Date(values.fill_date).toISOString(),
        odometer: Number(values.odometer),
        fuel_quantity_l: Number(values.fuel_quantity_l),
        total_price: Number(values.total_price),
        unit_price: Number(values.unit_price),
        fuel_density: values.fuel_density ? Number(values.fuel_density) : null,
        tank_status: values.tank_status,
        notes: values.notes ?? null,
        receipt_url: receiptUrl,
        source: receipt && ocrSummary ? 'ocr' : 'manual',
      })
      toast.success('Fuel log saved')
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
      title="Log a full tank"
      description="Upload your bill/dashboard screenshot or enter the values manually."
      widthClass="max-w-3xl"
    >
      <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        <p className="font-semibold text-slate-900">Fuel density insight</p>
        <p>For petrol, aim between 730–770 kg/m³ at 15°C. Values outside this range indicate adulteration impacting mileage.</p>
      </div>
      <form className="mt-4 grid gap-4 md:grid-cols-2" onSubmit={handleSubmit(onSubmit)}>
        <Input label="Fill-up date" type="date" {...register('fill_date')} error={errors.fill_date?.message} />
        <Input label="Odometer (km)" type="number" {...register('odometer')} error={errors.odometer?.message} />
        <Input label="Fuel quantity (L)" type="number" step="0.01" {...register('fuel_quantity_l')} error={errors.fuel_quantity_l?.message} />
        <Input label="Total price (₹)" type="number" step="0.01" {...register('total_price')} error={errors.total_price?.message} />
        <Input
          label="Unit price (₹/L)"
          type="number"
          step="0.01"
          {...register('unit_price', {
            onChange: () => setUnitManual(true),
          })}
          error={errors.unit_price?.message}
        />
        <Input label="Fuel density" type="number" step="0.1" placeholder="735" {...register('fuel_density')} error={errors.fuel_density?.message} />
        <Select
          label="Tank status"
          {...register('tank_status')}
          options={[
            { label: 'Full tank (recommended)', value: 'full' },
            { label: 'Partial top-up', value: 'partial' },
          ]}
        />
        <label className="flex flex-col gap-1 text-sm font-medium text-slate-700">
          Upload bill / dashboard
          <input type="file" accept="image/*" onChange={handleReceiptChange} className="rounded-lg border border-dashed border-slate-300 p-3" />
          {ocrLoading && <span className="text-xs text-indigo-600">Extracting text…</span>}
          {ocrSummary && !ocrLoading && <span className="text-xs text-slate-500">Preview: {ocrSummary}</span>}
        </label>
        <Textarea label="Notes" rows={3} className="md:col-span-2" placeholder="Octane level, pump name, etc." {...register('notes')} />
        {watch('tank_status') === 'partial' && (
          <p className="md:col-span-2 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-700">
            Mileage will be calculated only between two consecutive full tank entries.
          </p>
        )}
        <div className="md:col-span-2 flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !vehicleId}>
            {isSubmitting ? 'Saving…' : 'Save fuel log'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
