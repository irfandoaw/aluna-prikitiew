import * as ProgressPrimitive from '@radix-ui/react-progress'
import { cn } from '@/lib/utils'

export function Progress({ value = 0, className, indicatorClassName }: { value?: number; className?: string; indicatorClassName?: string }) {
  return (
    <ProgressPrimitive.Root value={Math.min(100, Math.max(0, value))} className={cn('relative h-2.5 w-full overflow-hidden rounded-full bg-bg-2', className)}>
      <ProgressPrimitive.Indicator
        className={cn('h-full rounded-full bg-gradient-to-r from-rose via-[#E07BC0] to-lav transition-[width] duration-700 ease-[cubic-bezier(.3,1.2,.5,1)]', indicatorClassName)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </ProgressPrimitive.Root>
  )
}
