import clsx from 'clsx'
import { forwardRef, InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  helperText?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(({ label, helperText, error, className, id, ...props }, ref) => {
  const inputId = id ?? props.name
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-slate-700" htmlFor={inputId}>
      {label}
      <input
        ref={ref}
        id={inputId}
        className={clsx(
          'w-full rounded-lg border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100',
          error ? 'border-red-500' : 'border-slate-200',
          className,
        )}
        {...props}
      />
      <span className={clsx('text-xs', error ? 'text-red-600' : 'text-slate-500')}>{error ?? helperText}</span>
    </label>
  )
})

Input.displayName = 'Input'
