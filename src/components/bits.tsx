import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FlaskConical } from 'lucide-react'
import { onToast, setPractice, useStore, type Toast } from '@/lib/store'
import { cn } from '@/lib/utils'

/** Re-render every `ms` so clocks and "x menit lalu" stay fresh. */
export function useTick(ms = 1000) {
  const [, set] = useState(0)
  useEffect(() => { const id = setInterval(() => set(n => n + 1), ms); return () => clearInterval(id) }, [ms])
}

/** Two-tap confirm for destructive buttons. */
export function useConfirm(ms = 3000) {
  const [armed, setArmed] = useState(false)
  useEffect(() => { if (!armed) return; const id = setTimeout(() => setArmed(false), ms); return () => clearTimeout(id) }, [armed, ms])
  return { armed, ask: (fn: () => void) => (armed ? (setArmed(false), fn()) : setArmed(true)) }
}

export function Ring({ value, size = 56, stroke = 6, className, track = 'var(--bg-2)', color = 'url(#ringGrad)', children }: {
  value: number; size?: number; stroke?: number; className?: string; track?: string; color?: string; children?: React.ReactNode
}) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r
  return (
    <div className={cn('relative grid place-items-center', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs><linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--rose)" /><stop offset="1" stopColor="var(--lav)" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} initial={false} animate={{ strokeDashoffset: c * (1 - Math.min(1, Math.max(0, value))) }}
          transition={{ type: 'spring', stiffness: 60, damping: 16 }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  )
}

export function CountUp({ to, decimals = 0 }: { to: number; decimals?: number }) {
  const [v, setV] = useState(to)
  const from = useRef(to)
  useEffect(() => {
    const start = from.current, t0 = performance.now(), dur = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700
    let raf = 0
    const step = (t: number) => {
      const k = dur ? Math.min(1, Math.max(0, (t - t0) / dur)) : 1, e = 1 - (1 - k) ** 3
      setV(start + (to - start) * e)
      if (k < 1) raf = requestAnimationFrame(step); else from.current = to
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [to])
  return <>{v.toFixed(decimals).replace('.', ',')}</>
}

export function PracticeBanner() {
  const practice = useStore(s => s.practice)
  return (
    <AnimatePresence initial={false}>
      {practice && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
          <div className="stripes mb-4 flex items-center justify-between rounded-2xl bg-card px-4 py-2.5 ring-1 ring-lav/30">
            <span className="flex items-center gap-2 text-sm font-extrabold text-lav"><FlaskConical className="size-4" /> Mode Latihan aktif</span>
            <button onClick={() => setPractice(false)} className="rounded-full bg-card px-3 py-1.5 text-[13px] font-extrabold shadow-soft">Selesai</button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Toaster() {
  const [items, setItems] = useState<Toast[]>([])
  useEffect(() => onToast(t => {
    setItems(x => [...x.slice(-1), t])
    setTimeout(() => setItems(x => x.filter(i => i.id !== t.id)), t.action ? 9000 : 3200)
  }), [])
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(env(safe-area-inset-top)+10px)] z-[60] flex flex-col items-center gap-2 px-4">
      <AnimatePresence>
        {items.map(t => (
          <motion.div key={t.id} layout initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl bg-ink px-4 py-3 text-sm font-bold text-bg shadow-2xl">
            <span>{t.msg}</span>
            {t.action && <a href={t.action.href} target="_blank" rel="noopener" className="shrink-0 rounded-xl bg-rose px-3 py-1.5 text-[13px] font-extrabold text-white">{t.action.label}</a>}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

export function Blobs() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <motion.div className="absolute -top-24 -left-20 size-80 rounded-full bg-rose/25 blur-3xl" animate={{ x: [0, 30, 0], y: [0, 20, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute -top-10 -right-24 size-72 rounded-full bg-lav/25 blur-3xl" animate={{ x: [0, -25, 0], y: [0, 30, 0] }} transition={{ duration: 17, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute top-[45%] -left-28 size-72 rounded-full bg-peach/20 blur-3xl" animate={{ x: [0, 20, 0] }} transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }} />
    </div>
  )
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 mb-2 px-1 text-[13px] font-extrabold text-muted">{children}</div>
}
