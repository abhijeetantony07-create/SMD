import clsx from 'clsx'
import { HTMLAttributes } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: 'success' | 'warning' | 'danger' | 'neutral'
}

const toneClasses: Record<Required<BadgeProps>['tone'], string> = {
  success: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
  warning: 'bg-amber-50 text-amber-600 ring-amber-100',
  danger: 'bg-rose-50 text-rose-600 ring-rose-100',
  neutral: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export const Badge = ({ tone = 'neutral', className, ...props }: BadgeProps) => (
  <span
    className={clsx('inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ring-1 ring-inset', toneClasses[tone], className)}
    {...props}
  />
)
