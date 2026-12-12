import { motion } from 'motion/react'
import { CheckCircle2, Clock, Trash2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { PracticeBanner, useConfirm } from '@/components/bits'
import { clearHistory, track, useStore } from '@/lib/store'
import { cn, hhmm, mmss } from '@/lib/utils'

export function History() {
  const s = useStore(x => x)
  const t = track(s), clear = useConfirm()
  const byDay = new Map<string, { start: number; end: number; gap: number | null }[]>()
  t.list.forEach((c, i) => {
    const k = new Date(c.start).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
    if (!byDay.has(k)) byDay.set(k, [])
    byDay.get(k)!.push({ ...c, gap: i ? c.start - t.list[i - 1].start : null })
  })
  const days = [...byDay.entries()].reverse()

  return (
    <div>
      <header className="mb-5"><div className="text-sm font-semibold text-muted">Tunjukkan ke bidan</div><h1 className="text-[28px] font-black tracking-tight">Riwayat</h1></header>
      <PracticeBanner />

      {!days.length && (
        <Card className="mb-4 flex flex-col items-center py-10 text-center">
          <motion.div animate={{ rotate: [0, -8, 8, 0] }} transition={{ duration: 3, repeat: Infinity }} className="mb-3 grid size-16 place-items-center rounded-3xl bg-lav-soft text-lav"><Clock className="size-8" /></motion.div>
          <div className="font-extrabold">Belum ada kontraksi{s.practice ? ' latihan' : ''}</div>
          <div className="text-sm text-muted">Riwayat muncul setelah tombol besar dipakai.</div>
        </Card>
      )}

      {days.map(([day, arr]) => (
        <Card key={day} className="mb-4">
          <CardTitle className="mb-2 capitalize">{day}</CardTitle>
          <div className="grid grid-cols-[3.2rem_minmax(0,1fr)_3.4rem] gap-x-3 pb-1 text-[11px] font-extrabold text-muted"><span>MULAI</span><span>DURASI</span><span className="text-right">JARAK</span></div>
          {arr.slice().reverse().map((c, i) => {
            const dur = c.end - c.start
            return (
              <motion.div key={c.start} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: Math.min(i, 10) * .03 }}
                className="tabular grid grid-cols-[3.2rem_minmax(0,1fr)_3.4rem] items-center gap-x-3 border-t border-line py-2 text-[15px]">
                <span className="font-bold">{hhmm(c.start)}</span>
                <span className="flex items-center gap-2">
                  <span className="h-2 rounded-full bg-gradient-to-r from-rose to-lav" style={{ width: `${Math.min(100, dur / 900)}%` }} />
                  <span className="shrink-0 font-semibold">{mmss(dur)}</span>
                </span>
                <span className="text-right text-muted">{c.gap != null && c.gap < 3 * 3_600_000 ? mmss(c.gap) : '–'}</span>
              </motion.div>
            )
          })}
        </Card>
      ))}

      <Card className="mb-4">
        <CardTitle className="mb-2">Kabar ke suami</CardTitle>
        {s.notifs.length ? s.notifs.slice(0, 15).map(n => (
          <div key={n.at + n.title} className="flex items-center gap-2.5 border-t border-line py-2 text-sm first:border-0">
            {n.ok === false ? <XCircle className="size-4 shrink-0 text-bad" /> : <CheckCircle2 className={cn('size-4 shrink-0', n.ok ? 'text-ok' : 'text-muted')} />}
            <span className="tabular shrink-0 font-bold text-muted">{hhmm(n.at)}</span>
            <span className="min-w-0 truncate">{n.title}</span>
          </div>
        )) : <div className="text-sm text-muted">Belum ada kabar terkirim.</div>}
      </Card>

      <Button variant="ghost" className="w-full text-bad" onClick={() => clear.ask(clearHistory)}>
        <Trash2 /> {clear.armed ? 'Yakin? Tekan lagi untuk hapus' : `Hapus riwayat${s.practice ? ' latihan' : ''}`}
      </Button>
    </div>
  )
}
