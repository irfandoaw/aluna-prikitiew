import * as React from 'react'
import { cn } from '@/lib/utils'

export const Input = ({ className, ...p }: React.InputHTMLAttributes<HTMLInputElement>) =>
  <input className={cn('h-12 w-full rounded-2xl border-2 border-line bg-bg px-4 text-base outline-none transition focus:border-lav focus:ring-4 focus:ring-lav/20', className)} {...p} />
export const Textarea = ({ className, ...p }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) =>
  <textarea className={cn('min-h-44 w-full rounded-2xl border-2 border-line bg-bg p-4 text-base outline-none transition focus:border-lav focus:ring-4 focus:ring-lav/20', className)} {...p} />
export const Label = ({ className, children, text, ...p }: React.LabelHTMLAttributes<HTMLLabelElement> & { text: string }) =>
  <label className={cn('mb-3 block', className)} {...p}><span className="mb-1.5 block text-[13px] font-bold text-muted">{text}</span>{children}</label>
