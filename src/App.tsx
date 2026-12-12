import { useEffect, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { HeartPulse, ListChecks, Luggage, Timer } from 'lucide-react'
import { Blobs, Toaster } from '@/components/bits'
import { Home } from '@/screens/Home'
import { Emergency } from '@/screens/Emergency'
import { Bag } from '@/screens/Bag'
import { History } from '@/screens/History'
import { SettingsSheet } from '@/screens/SettingsSheet'
import { consumeImported, toast, track, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const TABS = [
  { id: 'home', label: 'Kontraksi', Icon: Timer },
  { id: 'sos', label: 'Darurat', Icon: HeartPulse },
  { id: 'bag', label: 'Tas RS', Icon: Luggage },
  { id: 'hist', label: 'Riwayat', Icon: ListChecks },
] as const
type Tab = (typeof TABS)[number]['id']

function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return
    let lock: WakeLockSentinel | null = null
    const get = () => navigator.wakeLock.request('screen').then(l => (lock = l)).catch(() => {})
    get()
    const vis = () => { if (!document.hidden) get() }
    document.addEventListener('visibilitychange', vis)
    return () => { document.removeEventListener('visibilitychange', vis); lock?.release().catch(() => {}) }
  }, [on])
}

export default function App() {
  const [tab, setTab] = useState<Tab>('home')
  const [settings, setSettings] = useState(false)
  const running = useStore(s => !!track(s).current)
  useWakeLock(running)
  useEffect(() => { if (consumeImported()) setTimeout(() => toast('Pengaturan dari suami sudah terpasang 🤍'), 600) }, [])
  const go = (t: Tab) => { setTab(t); window.scrollTo({ top: 0 }) }

  return (
    <>
      <Blobs />
      <main className="pt-safe mx-auto min-h-full max-w-[520px] px-[18px] pb-[calc(env(safe-area-inset-bottom)+110px)]">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22, ease: 'easeOut' }}>
            {tab === 'home' && <Home openSettings={() => setSettings(true)} goSOS={() => go('sos')} />}
            {tab === 'sos' && <Emergency />}
            {tab === 'bag' && <Bag />}
            {tab === 'hist' && <History />}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav className="pb-safe fixed inset-x-0 bottom-0 z-30 flex justify-center px-3">
        <LayoutGroup>
          <div className="glass grid w-full max-w-[480px] grid-cols-4 gap-1 rounded-[26px] p-1.5 shadow-[0_12px_40px_-12px_rgb(120_50_80/.35)] ring-1 ring-line">
            {TABS.map(({ id, label, Icon }) => {
              const act = tab === id, sos = id === 'sos'
              return (
                <button key={id} onClick={() => go(id)} aria-current={act ? 'page' : undefined}
                  className={cn('relative flex flex-col items-center gap-0.5 rounded-[20px] py-2 text-[11.5px] font-extrabold transition-colors', act ? (sos ? 'text-bad' : 'text-rose') : 'text-muted')}>
                  {act && <motion.span layoutId="tab-pill" className={cn('absolute inset-0 rounded-[20px]', sos ? 'bg-bad-soft' : 'bg-rose-soft')} transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
                  <motion.span className="relative" animate={act ? { y: [0, -3, 0] } : {}} transition={{ duration: .35 }}><Icon className="size-6" strokeWidth={act ? 2.4 : 2} /></motion.span>
                  <span className="relative">{label}</span>
                </button>
              )
            })}
          </div>
        </LayoutGroup>
      </nav>

      <SettingsSheet open={settings} onOpenChange={setSettings} onPractice={() => go('home')} />
      <Toaster />
    </>
  )
}
