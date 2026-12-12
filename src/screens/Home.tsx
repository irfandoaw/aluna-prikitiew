import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Activity, Car, ChevronLeft, ChevronRight, Heart, Hourglass, Send, Settings as Cog, Siren, Sparkles, Timer, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { CountUp, PracticeBanner, Ring, useTick } from '@/components/bits'
import { Tips } from '@/components/Tips'
import { BABY, pregnancy } from '@/lib/data'
import { hideShareCard, journey, shareHref, simulate, stats, tapContraction, track, useStore, wifeName } from '@/lib/store'
import { MIN, ago, cn, hhmm, mmss } from '@/lib/utils'

export function Home({ openSettings, goSOS }: { openSettings: () => void; goSOS: () => void }) {
  const s = useStore(x => x)
  useTick(1000)
  const t = track(s), st = stats(t, s.settings.rule), r = s.settings.rule
  const p = pregnancy()
  const missing = [!s.settings.phones.suami && 'nomor suami', !s.settings.phones.mertua && 'nomor Ibu'].filter(Boolean) as string[]
  const needsSetup = missing.length > 0
  const showShare = !needsSetup && !s.importedSetup && !s.hideShare
  const last = t.list[t.list.length - 1]

  return (
    <div>
      {/* header */}
      <header className="mb-5 flex items-center gap-3.5">
        <Ring value={p.progress} size={62} stroke={6}>
          <div className="text-center leading-none"><div className="text-lg font-black">{p.week}</div><div className="text-[9px] font-bold text-muted">MINGGU</div></div>
        </Ring>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold text-muted">Hai, {wifeName(s)} 👋</div>
          <h1 className="truncate text-[26px] leading-tight font-black tracking-tight">Aluna Prikitiew</h1>
          <div className="text-[13px] font-semibold text-muted">{p.days > 0 ? `${p.day ? `+${p.day} hari · ` : ''}${p.days} hari menuju HPL` : 'Hari HPL sudah tiba 💕'}</div>
        </div>
        <Button variant="outline" size="icon" onClick={openSettings} aria-label="Pengaturan" className="border-0 shadow-soft"><Cog /></Button>
      </header>

      <PracticeBanner />

      {needsSetup && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="relative mb-4 overflow-hidden rounded-xl2 bg-gradient-to-br from-rose to-lav p-4 text-white shadow-glow">
          <Sparkles className="absolute -right-2 -top-2 size-20 opacity-20" />
          <div className="text-lg font-black">Lengkapi dulu, yuk 🌷</div>
          <p className="mt-0.5 mb-3 text-sm opacity-90">Yang belum diisi: {missing.join(' dan ')}. Cukup sekali.</p>
          <Button variant="white" className="w-full text-rose" onClick={openSettings}>Buka Pengaturan</Button>
        </motion.div>
      )}

      {showShare && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="relative mb-4 overflow-hidden rounded-xl2 bg-gradient-to-br from-lav to-rose p-4 text-white shadow-glow">
          <Send className="absolute -right-3 -top-3 size-20 opacity-15" />
          <div className="text-lg font-black">Kirim app ke istri 💌</div>
          <p className="mt-0.5 mb-3 text-sm opacity-90">Semua nama, nomor, dan kanal kabar ikut terpasang. Istri cukup buka link lalu Add to Home Screen.</p>
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <Button asChild variant="white" className="text-lav"><a href={shareHref(s.settings)} target="_blank" rel="noopener"><Send /> Kirim via WhatsApp</a></Button>
            <Button variant="white" className="bg-white/20 text-white shadow-none" onClick={hideShareCard}>Nanti</Button>
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {st.met ? (
          <motion.div key="met" initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="mb-4 rounded-xl2 bg-gradient-to-br from-bad to-[#F2667C] p-4 text-white shadow-[0_18px_40px_-14px_var(--bad)]">
            <div className="flex items-center gap-2 text-xl font-black"><motion.span animate={{ rotate: [0, -12, 12, 0] }} transition={{ repeat: Infinity, duration: 1.4 }}><Siren className="size-6" /></motion.span> Waktunya ke RS</div>
            <p className="mt-1 mb-3 text-[15px] opacity-95">Pola {r.interval}-{r.duration}-1 sudah tercapai. Suami sudah dikabari. Bawa tas, hubungi Ibu.</p>
            <div className="grid grid-cols-2 gap-2.5">
              <Button variant="white" onClick={() => journey('go')}><Car /> Berangkat</Button>
              <Button variant="white" onClick={goSOS}>Darurat</Button>
            </div>
          </motion.div>
        ) : st.near ? (
          <motion.div key="near" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mb-4 rounded-xl2 bg-warn-soft p-4 ring-1 ring-warn/30">
            <div className="text-lg font-black">Makin teratur 🌙</div>
            <p className="text-sm text-muted">Jarak & durasi sudah sesuai selama {Math.round(st.cover / MIN)} menit. Siapkan tas dan kabari Ibu.</p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {s.practice && (
        <Button variant="secondary" className="mb-2 w-full" onClick={simulate}><Zap /> Simulasikan 1 jam kontraksi</Button>
      )}

      <ContractionButton running={t.current} target={r.duration * MIN} />

      <p className="mb-5 text-center text-sm font-semibold text-muted">
        {t.current ? 'Tekan lagi saat kontraksi reda' : last ? `Kontraksi terakhir ${ago(last.start)} · durasi ${mmss(last.end - last.start)}` : 'Belum ada kontraksi tercatat'}
      </p>

      <Card className="mb-4">
        <CardHeader className="mb-3"><CardTitle>1 jam terakhir</CardTitle><span className="rounded-full bg-bg-2 px-2.5 py-1 text-xs font-extrabold text-muted">aturan {r.interval}-{r.duration}-{r.window >= 60 ? r.window / 60 : r.window + 'm'}</span></CardHeader>
        <div className="grid grid-cols-3 gap-2">
          <Stat icon={<Timer />} label="jarak rata²" value={st.avgInt == null ? '–' : mmss(st.avgInt)} ok={st.intOk} />
          <Stat icon={<Hourglass />} label="durasi rata²" value={st.avgDur == null ? '–' : mmss(st.avgDur)} ok={st.durOk} />
          <Stat icon={<Activity />} label="sudah teratur" value={st.n < 2 ? '–' : Math.round(st.cover / MIN) + 'm'} ok={st.covOk} />
        </div>
        <Progress className="mt-3" value={st.n < 2 ? 0 : (st.cover / (r.window * MIN)) * 100 * (st.intOk && st.durOk ? 1 : .5)} />
        <NotifLine />
      </Card>

      <BabyCard />
      <Tips />
      <QuoteCard bump={t.list.length} />
    </div>
  )
}

function Stat({ icon, label, value, ok }: { icon: React.ReactNode; label: string; value: string; ok?: boolean }) {
  return (
    <div className={cn('rounded-2xl p-2.5 text-center transition-colors [&_svg]:mx-auto [&_svg]:mb-1 [&_svg]:size-4', ok ? 'bg-ok-soft text-ok' : 'bg-bg text-muted')}>
      {icon}
      <motion.div key={value} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className={cn('tabular text-xl font-black', ok ? 'text-ok' : 'text-ink')}>{value}</motion.div>
      <div className="text-[11px] font-bold">{label}</div>
    </div>
  )
}

function NotifLine() {
  const n = useStore(s => s.notifs[0])
  return (
    <div className="mt-3 flex items-center gap-2 text-[13px] font-semibold text-muted">
      <span className={cn('relative flex size-2.5', n?.ok === false ? 'text-bad' : 'text-ok')}>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-current opacity-50" />
        <span className="relative inline-flex size-2.5 rounded-full bg-current" />
      </span>
      <Send className="size-3.5" />
      {n ? `Kabar terakhir ke suami ${hhmm(n.at)} · ${n.ok === false ? 'gagal' : n.ok ? 'terkirim' : 'mengirim…'}` : 'Suami dapat kabar otomatis'}
    </div>
  )
}

function ContractionButton({ running, target }: { running: number | null; target: number }) {
  const elapsed = running ? Date.now() - running : 0
  const reached = elapsed >= target
  const breathIn = Math.floor(elapsed / 4000) % 2 === 0
  return (
    <div className="relative my-3 grid place-items-center">
      {/* ripples */}
      {[0, 1, 2].map(i => (
        <motion.span key={i} aria-hidden className={cn('absolute aspect-square w-[min(66vw,250px)] rounded-full border-2', running ? 'border-lav/60' : 'border-rose/40')}
          animate={{ scale: [1, 1.35], opacity: [0.6, 0] }} transition={{ duration: running ? 2.4 : 3.6, repeat: Infinity, delay: i * (running ? 0.8 : 1.2), ease: 'easeOut' }} />
      ))}
      <motion.button onClick={() => { tapContraction(); navigator.vibrate?.(30) }}
        whileTap={{ scale: 0.94 }} animate={running ? { scale: [1, 1.03, 1] } : { scale: [1, 1.02, 1] }}
        transition={{ duration: running ? 8 : 4, repeat: Infinity, ease: 'easeInOut' }}
        aria-label={running ? 'Kontraksi selesai' : 'Kontraksi mulai'}
        className={cn('relative grid aspect-square w-[min(66vw,250px)] place-items-center rounded-full text-white outline-none focus-visible:ring-8 focus-visible:ring-lav/30',
          running ? 'bg-[radial-gradient(circle_at_30%_25%,#C9BBFA,var(--lav)_55%,var(--rose)_130%)] shadow-[0_22px_50px_-14px_var(--lav)]'
            : 'bg-[radial-gradient(circle_at_30%_25%,#FFC2CF,var(--rose)_58%,var(--lav)_125%)] shadow-glow')}>
        {running && (
          <div className="absolute inset-2">
            <svg viewBox="0 0 100 100" className="size-full -rotate-90">
              <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,.25)" strokeWidth="3" />
              <circle cx="50" cy="50" r="47" fill="none" stroke={reached ? '#B8F5DD' : '#fff'} strokeWidth="3.4" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 47} strokeDashoffset={2 * Math.PI * 47 * (1 - Math.min(1, elapsed / target))} style={{ transition: 'stroke-dashoffset 1s linear' }} />
            </svg>
          </div>
        )}
        <div className="relative flex flex-col items-center gap-1">
          {running ? (
            <>
              <AnimatePresence mode="wait">
                <motion.span key={breathIn ? 'in' : 'out'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="text-sm font-bold opacity-95">
                  {breathIn ? 'Tarik napas…' : 'Hembuskan…'}
                </motion.span>
              </AnimatePresence>
              <span className="tabular text-5xl font-black tracking-wide">{mmss(elapsed)}</span>
              <span className="rounded-full bg-white/25 px-4 py-1 text-lg font-extrabold">Selesai</span>
            </>
          ) : (
            <>
              <motion.span animate={{ scale: [1, 1.15, 1, 1.1, 1] }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 1 }}><Heart className="size-9 fill-white" /></motion.span>
              <span className="text-[22px] font-black">Kontraksi mulai</span>
              <span className="text-[13px] font-semibold opacity-90">tekan saat mulai terasa</span>
            </>
          )}
        </div>
      </motion.button>
    </div>
  )
}

const curWeek = () => Math.min(40, Math.max(27, pregnancy().week))
function BabyCard() {
  const real = curWeek()
  const [w, setW] = useState(real)
  useEffect(() => { if (w === real) return; const id = setTimeout(() => setW(real), 8000); return () => clearTimeout(id) }, [w, real])
  const [emoji, name, kg, cm] = BABY[w]
  const fs = Math.round(36 + (cm - 36) / 15 * 26)
  const pct = ((w - 27) / 13) * 100
  const go = (d: number) => setW(x => Math.min(40, Math.max(27, x + d)))
  return (
    <Card className="mb-4 grid grid-cols-[96px_minmax(0,1fr)] items-center gap-3.5 overflow-hidden">
      <div className="relative grid h-24 place-items-center rounded-[20px] bg-[radial-gradient(circle_at_50%_40%,var(--rose-soft),var(--bg))]" aria-hidden>
        <motion.span className="absolute top-1.5 right-2 text-[13px]" animate={{ scale: [1, 1.3, 1, 1.2, 1] }} transition={{ duration: 1.1, repeat: Infinity }}>💗</motion.span>
        <AnimatePresence mode="popLayout">
          <motion.span key={w} style={{ fontSize: fs, lineHeight: 1 }}
            initial={{ scale: 0.3, rotate: -18, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
            <motion.span className="block" animate={{ y: [0, -5, 0], scale: [1, 1.05, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}>{emoji}</motion.span>
          </motion.span>
        </AnimatePresence>
        <motion.span className="absolute bottom-2.5 h-2 rounded-full bg-[#783c50]/15" style={{ width: fs * .8 }} animate={{ scaleX: [1, .82, 1], opacity: [1, .6, 1] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }} />
      </div>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-1">
          <span className="text-[13px] font-extrabold text-muted">Minggu {w} · <span className="text-lav">{w === real ? 'sekarang' : w > real ? 'nanti' : 'dulu'}</span></span>
          <span className="flex gap-1">
            <button onClick={() => go(-1)} aria-label="Minggu sebelumnya" className="grid size-10 place-items-center rounded-xl bg-bg text-muted active:scale-90"><ChevronLeft className="size-5" /></button>
            <button onClick={() => go(1)} aria-label="Minggu berikutnya" className="grid size-10 place-items-center rounded-xl bg-bg text-muted active:scale-90"><ChevronRight className="size-5" /></button>
          </span>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={w} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="mt-0.5 mb-1 text-[17px] leading-snug font-black">Dedek sebesar {name}</motion.div>
        </AnimatePresence>
        <div className="flex gap-3.5 text-[13px] text-muted">
          <span><b className="tabular text-base text-ink"><CountUp to={kg} decimals={1} /></b> kg</span>
          <span><b className="tabular text-base text-ink"><CountUp to={cm} /></b> cm</span>
        </div>
        <div className="relative mt-2.5 h-2 rounded-full bg-bg-2">
          <motion.i className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-rose to-lav" initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
          <motion.span className="absolute top-1/2 -mt-[7px] -ml-[7px] size-3.5 rounded-full border-[3px] border-rose bg-white" initial={false} animate={{ left: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 16 }} />
        </div>
        <div className="mt-1 flex justify-between text-[11px] font-semibold text-muted"><span>27 mgg</span><span>HPL · 40 mgg</span></div>
      </div>
    </Card>
  )
}

function QuoteCard({ bump }: { bump: number }) {
  const msgs = useStore(s => s.settings.messages)
  const husband = useStore(s => s.settings.husband)
  const [i, setI] = useState(() => Math.floor(Math.random() * 10))
  useEffect(() => { if (bump) setI(x => x + 1) }, [bump])
  const list = msgs.filter(Boolean)
  if (!list.length) return null
  return (
    <button onClick={() => setI(x => x + 1)} className="relative mb-4 block w-full overflow-hidden rounded-xl2 bg-gradient-to-br from-lav-soft to-rose-soft p-5 text-left shadow-soft">
      <Heart className="absolute -right-3 -bottom-3 size-24 fill-rose/10 text-rose/10" />
      <AnimatePresence mode="wait">
        <motion.p key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="relative text-[17px] leading-relaxed font-extrabold">
          “{list[i % list.length]}”
        </motion.p>
      </AnimatePresence>
      <div className="relative mt-2 text-[13px] font-bold text-muted">— {husband || 'Suamimu'} · ketuk untuk pesan lain</div>
    </button>
  )
}
