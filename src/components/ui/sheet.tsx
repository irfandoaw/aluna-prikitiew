import * as React from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Sheet({ open, onOpenChange, title, description, children, className }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; description?: string; children: React.ReactNode; className?: string
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-[#2a1426]/45 backdrop-blur-[2px] data-[state=open]:animate-[fade_.2s_ease-out]" />
        <Dialog.Content className={cn('fixed inset-x-0 bottom-0 z-50 mx-auto max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-[28px] bg-bg px-5 pt-3 pb-safe shadow-2xl outline-none data-[state=open]:animate-[up_.28s_cubic-bezier(.2,.9,.3,1.1)]', className)}>
          <div className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-line" />
          <div className="mb-3 flex items-start justify-between gap-3">
            <div>
              <Dialog.Title className="text-2xl font-black tracking-tight">{title}</Dialog.Title>
              {description ? <Dialog.Description className="text-sm text-muted">{description}</Dialog.Description> : <Dialog.Description className="sr-only">{title}</Dialog.Description>}
            </div>
            <Dialog.Close className="grid size-10 place-items-center rounded-2xl bg-bg-2 text-muted" aria-label="Tutup"><X className="size-5" /></Dialog.Close>
          </div>
          <div className="pb-4">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
