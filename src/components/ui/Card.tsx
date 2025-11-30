import clsx from 'clsx'
import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: string
  action?: React.ReactNode
  padding?: 'md' | 'lg'
}

export const Card = ({ className, children, title, action, padding = 'md', ...props }: CardProps) => {
  return (
    <div className={clsx('rounded-2xl border border-slate-200 bg-white shadow-sm', className)} {...props}>
      <div className={clsx('flex flex-col gap-4', padding === 'md' ? 'p-4' : 'p-6')}>
        {(title || action) && (
          <div className="flex items-center justify-between gap-3">
            {title && <h3 className="text-base font-semibold text-slate-900">{title}</h3>}
            {action}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}
