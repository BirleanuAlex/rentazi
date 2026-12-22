import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from 'react'
import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const base =
  'h-11 w-full rounded-2xl border border-line bg-field px-3.5 text-[15px] text-ink outline-none transition placeholder:text-muted/70 focus:border-teal/60 focus:ring-4 focus:ring-teal/15'

export function Label({ children, hint }: { children: ReactNode; hint?: ReactNode }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between text-[13px] font-medium text-muted">
      {children}
      {hint && <span className="text-xs font-normal">{hint}</span>}
    </span>
  )
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode
  hint?: ReactNode
  icon?: ReactNode
  suffix?: ReactNode
}

export function Input({ label, hint, icon, suffix, className, ...props }: InputProps) {
  const field = (
    <span className="relative block">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">{icon}</span>
      )}
      <input className={cn(base, icon && 'pl-10', suffix && 'pr-12', className)} {...props} />
      {suffix && (
        <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-muted">
          {suffix}
        </span>
      )}
    </span>
  )
  if (!label) return field
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      {field}
    </label>
  )
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode
  options: { value: string; label: string }[]
}

export function Select({ label, options, className, ...props }: SelectProps) {
  const field = (
    <span className="relative block">
      <select className={cn(base, 'cursor-pointer appearance-none pr-10', className)} {...props}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted" />
    </span>
  )
  if (!label) return field
  return (
    <label className="block">
      <Label>{label}</Label>
      {field}
    </label>
  )
}

export function Textarea({ label, className, ...props }: InputHTMLAttributes<HTMLTextAreaElement> & { label?: string }) {
  return (
    <label className="block">
      {label && <Label>{label}</Label>}
      <textarea rows={3} className={cn(base, 'h-auto resize-none py-3', className)} {...props} />
    </label>
  )
}
