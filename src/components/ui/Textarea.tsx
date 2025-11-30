import clsx from 'clsx'
import { forwardRef, TextareaHTMLAttributes } from 'react'

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(({ label, error, className, id, ...props }, ref) => {
  const inputId = id ?? props.name
  return (
    <label className="flex flex-col gap-1 text-sm font-medium text-slate-700" htmlFor={inputId}>
      {label}
      <textarea
        ref={ref}
        id={inputId}
        className={clsx(
          'w-full rounded-xl border px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100',
          error ? 'border-red-500' : 'border-slate-200',
          className,
        )}
        rows={props.rows ?? 3}
        {...props}
      />
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  )
})

Textarea.displayName = 'Textarea'
