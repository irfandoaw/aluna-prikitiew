import { useState } from 'react'
import { motion } from 'motion/react'
import { Baby, Car, Droplet, Droplets, Hospital, MapPin, MessageCircle, Phone, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardTitle } from '@/components/ui/card'
import { Sheet } from '@/components/ui/sheet'
import { PracticeBanner } from '@/components/bits'
import { DANGERS } from '@/lib/data'
import { danger, journey, stats, summaryText, useStore, wifeName } from '@/lib/store'
import { cn, mapsHref, telHref, wa62 } from '@/lib/utils'

const DANGER_ICON = { 'Ketuban pecah': Droplets, 'Perdarahan': Droplet, 'Gerak janin berkurang': Baby } as const

export function Emergency() {
  const s = useStore(x => x)
  const [open, setOpen] = useState<string | null>(null)
  const p = s.settings.phones, rs = s.settings.rs
  const people = [
    { em: '🏥', nm: `IGD ${rs}`, ph: p.igd, wa: false, tone: 'bg-bad-soft' },
    { em: '👩‍⚕️', nm: 'Bidan / Dokter', ph: p.bidan, wa: true, tone: 'bg-lav-soft' },
    { em: '👵', nm: 'Mertua', sub: 'pendamping utama', ph: p.mertua, wa: true, tone: 'bg-rose-soft' },
    { em: '🤱', nm: `Ibu ${s.settings.husband || 'suami'}`, sub: 'cadangan', ph: p.ibu, wa: true, tone: 'bg-warn-soft' },
    { em: '💙', nm: s.settings.husband || 'Suami', ph: p.suami, wa: true, tone: 'bg-lav-soft' },
  ]
  const family = `https://wa.me/?text=${encodeURIComponent(`${s.practice ? '[LATIHAN] ' : ''}Kabar dari ${wifeName(s)}: kontraksi sudah dimulai. ${summaryText(stats())} Mohon bersiap ya 🙏`)}`

  return (
    <div>
      <header className="mb-5">
        <div className="text-sm font-semibold text-muted">Tenang, satu langkah saja</div>
        <h1 className="text-[28px] font-black tracking-tight">Darurat</h1>
      </header>
      <PracticeBanner />

      <Card className="mb-4">
        <CardTitle className="flex items-center gap-2"><ShieldAlert className="size-5 text-bad" /> Ada tanda bahaya?</CardTitle>
        <CardDescription className="mt-0.5 mb-3">Tekan salah satu. Suami langsung dikabari, lalu segera ke RS.</CardDescription>
        <div className="grid grid-cols-3 gap-2.5">
          {DANGERS.map((d, i) => {
            const Icon = DANGER_ICON[d]
            return (
              <motion.button key={d} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }} whileTap={{ scale: .93 }}
                onClick={() => { danger(d); setOpen(d) }}
                className="relative flex min-h-28 flex-col items-center justify-center gap-2 overflow-hidden rounded-[20px] bg-bad-soft p-2 text-center text-sm leading-tight font-extrabold text-bad ring-1 ring-bad/15">
                <span className="grid size-11 place-items-center rounded-2xl bg-card shadow-sm"><Icon className="size-6" /></span>{d}
              </motion.button>
            )
          })}
        </div>
      </Card>

      <Card className="mb-4">
        <CardTitle className="mb-3">Perjalanan ke RS</CardTitle>
        <div className="grid grid-cols-2 gap-2.5">
          <Button onClick={() => journey('go')}><Car /> Berangkat</Button>
          <Button variant="ok" onClick={() => journey('arrive')}><Hospital /> Sudah sampai</Button>
        </div>
        <Button asChild variant="secondary" className="mt-2.5 w-full">
          <a href={mapsHref(s.settings.rsMaps || rs)} target="_blank" rel="noopener"><MapPin /> Petunjuk jalan ke RS</a>
        </Button>
      </Card>

      <Card className="mb-4">
        <CardTitle className="mb-1">Hubungi</CardTitle>
        <div className="divide-y divide-line">
          {people.map(x => (
            <div key={x.nm} className="flex items-center gap-3 py-2.5">
              <span className={cn('grid size-11 shrink-0 place-items-center rounded-2xl text-xl', x.tone)}>{x.em}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-extrabold">{x.nm}</div>
                <div className="truncate text-[13px] text-muted">{x.ph || 'belum diisi'}{x.sub ? ` · ${x.sub}` : ''}</div>
              </div>
              {x.wa && <IconLink href={`https://wa.me/${wa62(x.ph)}`} disabled={!x.ph} label={`WhatsApp ${x.nm}`} className="bg-[#DCF8E4] text-[#1DA851] dark:bg-[#1E3A28]"><MessageCircle /></IconLink>}
              <IconLink href={telHref(x.ph)} disabled={!x.ph} label={`Telepon ${x.nm}`} className="bg-ok-soft text-ok" blank={false}><Phone /></IconLink>
            </div>
          ))}
        </div>
        <Button asChild variant="secondary" className="mt-2 w-full"><a href={family} target="_blank" rel="noopener"><MessageCircle /> Kabari keluarga via WhatsApp</a></Button>
      </Card>

      <Sheet open={!!open} onOpenChange={o => !o && setOpen(null)} title={open || ''} description={`Suami sudah dikabari. Jangan menunggu, segera ke ${rs}.`}>
        <div className="grid gap-2.5">
          {p.igd && <Button asChild variant="destructive" size="lg"><a href={telHref(p.igd)}><Phone /> Telepon IGD</a></Button>}
          {p.mertua && <Button asChild size="lg"><a href={telHref(p.mertua)}><Phone /> Telepon mertua</a></Button>}
          {p.bidan && <Button asChild variant="lav" size="lg"><a href={telHref(p.bidan)}><Phone /> Telepon bidan / dokter</a></Button>}
          <Button asChild variant="secondary" size="lg"><a href={mapsHref(s.settings.rsMaps || rs)} target="_blank" rel="noopener"><MapPin /> Maps ke RS</a></Button>
          <Button variant="ok" size="lg" onClick={() => { journey('go'); setOpen(null) }}><Car /> Saya berangkat sekarang</Button>
        </div>
      </Sheet>
    </div>
  )
}

function IconLink({ href, disabled, label, className, children, blank = true }: { href: string; disabled: boolean; label: string; className?: string; children: React.ReactNode; blank?: boolean }) {
  return (
    <a href={href} aria-label={label} aria-disabled={disabled} {...(blank ? { target: '_blank', rel: 'noopener' } : {})}
      className={cn('grid size-11 shrink-0 place-items-center rounded-2xl transition active:scale-90 [&_svg]:size-5', disabled && 'pointer-events-none opacity-30', className)}>
      {children}
    </a>
  )
}
