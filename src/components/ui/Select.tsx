import clsx from 'clsx'
import { forwardRef, SelectHTMLAttributes, ReactNode } from 'react'

interface Option {
  label: ReactNode
  value: string | number
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: Option[]
  error?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(({ label, options, className, error, id, ...props }, ref) => {
  const inputId = id ?? props.name
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-slate-700" htmlFor={inputId}>
      {label}
      <select
        ref={ref}
        id={inputId}
        className={clsx(
          'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100',
          error ? 'border-red-500' : 'border-slate-200',
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
})

Select.displayName = 'Select'
