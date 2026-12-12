import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-extrabold transition-all active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 outline-none focus-visible:ring-4 focus-visible:ring-lav/40 [&_svg]:size-5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-gradient-to-br from-rose to-[#F58AA5] text-white shadow-[0_10px_24px_-10px_var(--rose)]',
        lav: 'bg-gradient-to-br from-lav to-[#B7A5F5] text-white shadow-[0_10px_24px_-10px_var(--lav)]',
        ok: 'bg-gradient-to-br from-ok to-[#4CC39A] text-white shadow-[0_10px_24px_-10px_var(--ok)]',
        destructive: 'bg-gradient-to-br from-bad to-[#F2667C] text-white shadow-[0_10px_24px_-10px_var(--bad)]',
        white: 'bg-white text-bad shadow-sm',
        secondary: 'bg-bg-2 text-ink',
        ghost: 'text-muted hover:bg-bg-2',
        outline: 'border-2 border-line bg-card text-ink',
      },
      size: {
        default: 'h-13 rounded-2xl px-5 text-base',
        sm: 'h-10 rounded-xl px-3 text-sm',
        lg: 'h-15 rounded-[1.25rem] px-6 text-lg',
        icon: 'size-11 rounded-2xl',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> { asChild?: boolean }

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button'
  return <Comp className={cn(buttonVariants({ variant, size, className }))} {...props} />
}
export { buttonVariants }
