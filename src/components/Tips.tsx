import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Lightbulb } from 'lucide-react'
import { TIPS, pregnancy } from '@/lib/data'
import { cn } from '@/lib/utils'

const TONES = ['from-rose-soft to-lav-soft', 'from-lav-soft to-[var(--ok-soft)]', 'from-warn-soft to-rose-soft']

export function Tips() {
  const w = Math.min(40, Math.max(27, pregnancy().week))
  const tips = TIPS[w]
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const onScroll = () => { const el = ref.current; if (el) setI(Math.round(el.scrollLeft / (el.firstElementChild as HTMLElement).offsetWidth)) }
  return (
    <section className="mb-4">
      <div className="mb-2 flex items-center justify-between px-1">
        <h3 className="flex items-center gap-1.5 text-[17px] font-extrabold"><Lightbulb className="size-5 text-warn" /> Tips minggu {w}</h3>
        <span className="flex gap-1.5">{tips.map((_, k) => <span key={k} className={cn('h-1.5 rounded-full transition-all', k === i ? 'w-5 bg-rose' : 'w-1.5 bg-line')} />)}</span>
      </div>
      <div ref={ref} onScroll={onScroll} className="-mx-[18px] flex snap-x snap-mandatory gap-3 overflow-x-auto px-[18px] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {tips.map(([em, title, body], k) => (
          <motion.article key={title} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: k * .08 }}
            className={cn('relative min-w-0 shrink-0 basis-[78%] snap-start overflow-hidden rounded-xl2 bg-gradient-to-br p-4 shadow-soft', TONES[k % 3])}>
            <motion.div className="mb-2 grid size-12 place-items-center rounded-2xl bg-card text-2xl shadow-sm" animate={{ rotate: [0, -6, 6, 0] }} transition={{ duration: 4, repeat: Infinity, delay: k }}>{em}</motion.div>
            <div className="text-[16px] font-black">{title}</div>
            <p className="mt-0.5 text-sm leading-snug text-ink/75">{body}</p>
          </motion.article>
        ))}
      </div>
      <p className="px-1 text-[11px] text-muted">Info umum. Selalu ikuti arahan dokter/bidan.</p>
    </section>
  )
}
