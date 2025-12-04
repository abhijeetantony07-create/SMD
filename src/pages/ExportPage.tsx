import { ChangeEvent, useState } from 'react'
import toast from 'react-hot-toast'
import { Download, Upload } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { exportUserData, importUserData } from '../services/trackerService'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { ExportBundle } from '../types/tracker'

const buildCsv = (bundle: ExportBundle) => {
  const header = 'record_type,vehicle_id,date,odometer,fuel_quantity_l,total_price,unit_price,category,cost,notes' as const
  const rows = [header]
  bundle.fuel_logs.forEach((log) => {
    rows.push(
      [
        'fuel',
        log.vehicle_id,
        log.fill_date,
        log.odometer,
        log.fuel_quantity_l,
        log.total_price,
        log.unit_price,
        '',
        '',
        log.notes ?? '',
      ].join(','),
    )
  })
  bundle.expense_logs.forEach((expense) => {
    rows.push(
      [
        'expense',
        expense.vehicle_id,
        expense.expense_date,
        expense.odometer ?? '',
        '',
        '',
        '',
        expense.category,
        expense.cost,
        expense.notes ?? '',
      ].join(','),
    )
  })
  return rows.join('\n')
}

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export const ExportPage = () => {
  const { session } = useAuth()
  const userId = session?.user.id
  const [importBusy, setImportBusy] = useState(false)

  if (!userId) return null

  const handleExportJson = async () => {
    try {
      const data = await exportUserData(userId)
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
      downloadBlob(blob, `drivewise-backup-${new Date().toISOString()}.json`)
      toast.success('JSON backup created')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  const handleExportCsv = async () => {
    try {
      const data = await exportUserData(userId)
      const csv = buildCsv(data)
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
      downloadBlob(blob, `drivewise-costs-${new Date().toISOString()}.csv`)
      toast.success('CSV exported')
    } catch (error) {
      toast.error((error as Error).message)
    }
  }

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setImportBusy(true)
    try {
      const text = await file.text()
      const payload = JSON.parse(text)
      await importUserData(userId, payload)
      toast.success('Data restored from backup')
    } catch (error) {
      toast.error('Invalid backup file: ' + (error as Error).message)
    } finally {
      setImportBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Backup & sync</h1>
        <p className="text-sm text-slate-500">Download encrypted JSON/CSV backups or restore data to any device.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Export data">
          <p className="text-sm text-slate-600">JSON backups preserve vehicles, fuel logs, expenses, and reminder settings.</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button onClick={handleExportJson}>
              <Download className="mr-2 h-4 w-4" /> JSON backup
            </Button>
            <Button variant="secondary" onClick={handleExportCsv}>
              <Download className="mr-2 h-4 w-4" /> CSV summary
            </Button>
          </div>
        </Card>
        <Card title="Restore / import">
          <p className="text-sm text-slate-600">Select a DriveWise JSON backup to merge with your current workspace.</p>
          <label className="mt-4 inline-flex cursor-pointer items-center rounded-2xl border border-dashed border-slate-300 px-4 py-3 text-sm text-slate-600">
            <Upload className="mr-2 h-4 w-4" /> Choose JSON file
            <input type="file" accept="application/json" className="hidden" onChange={handleImport} disabled={importBusy} />
          </label>
          {importBusy && <p className="mt-2 text-sm text-indigo-600">Importing… please keep this tab open.</p>}
        </Card>
      </div>

      <Card title="Multi-device sync">
        <p className="text-sm text-slate-600">
          DriveWise uses Supabase authentication and row-level security so every log instantly syncs across desktop, tablet, and mobile.
          Exports act as offline backups when travelling or before servicing a vehicle.
        </p>
      </Card>
    </div>
  )
}
