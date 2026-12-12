import { useEffect, useState } from 'react'
import { BellRing, Copy, FlaskConical, Hand, Link2, RefreshCw, Send, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Label, Textarea } from '@/components/ui/input'
import { Sheet } from '@/components/ui/sheet'
import { SectionTitle, useConfirm } from '@/components/bits'
import { getState, newTopic, notify, saveSettings, setPractice, setupLink, toast, useStore, wipeAll, type Settings } from '@/lib/store'
import { wa62 } from '@/lib/utils'

const PHONES = [['suami', 'Suami'], ['mertua', 'Mertua (pendamping utama)'], ['ibu', 'Ibu suami (cadangan)'], ['bidan', 'Bidan / dokter'], ['igd', 'IGD rumah sakit']] as const

export function SettingsSheet({ open, onOpenChange, onPractice }: { open: boolean; onOpenChange: (o: boolean) => void; onPractice: () => void }) {
  const saved = useStore(s => s.settings)
  const [f, setF] = useState<Settings>(saved)
  const [msgs, setMsgs] = useState(saved.messages.join('\n'))
  const topicC = useConfirm(), wipeC = useConfirm()
  useEffect(() => { if (open) { setF(getState().settings); setMsgs(getState().settings.messages.join('\n')) } }, [open])
  useEffect(() => { setF(x => ({ ...x, topic: saved.topic })) }, [saved.topic])

  const set = (k: keyof Settings, v: string) => setF(x => ({ ...x, [k]: v }))
  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    saveSettings({ ...f, rs: f.rs.trim() || 'RS', messages: msgs.split('\n').map(x => x.trim()).filter(Boolean),
      rule: { interval: +f.rule.interval || 5, duration: +f.rule.duration || 1, window: +f.rule.window || 60 } })
    onOpenChange(false); toast('Tersimpan 🤍')
  }
  const invite = `https://wa.me/${wa62(f.phones.suami)}?text=${encodeURIComponent(`${f.husband || 'Ayah'}, pasang app "ntfy" dari App Store. Buka app, tekan +, isi nama kanal:\n\n${saved.topic}\n\n(server: ntfy.sh). Nanti kabar kontraksiku masuk otomatis 🤍`)}`

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Pengaturan" description="Cukup diisi sekali. Semua tersimpan di HP ini.">
      <form onSubmit={submit}>
        <SectionTitle>Nama panggilan</SectionTitle>
        <div className="grid grid-cols-2 gap-2.5">
          <Label text="Istri"><Input value={f.wife} onChange={e => set('wife', e.target.value)} placeholder="mis. Bunda" /></Label>
          <Label text="Suami"><Input value={f.husband} onChange={e => set('husband', e.target.value)} placeholder="mis. Ayah" /></Label>
        </div>
        <SectionTitle>Nomor penting</SectionTitle>
        {PHONES.map(([k, l]) => (
          <Label key={k} text={l}><Input inputMode="tel" value={f.phones[k]} placeholder="08…" onChange={e => setF(x => ({ ...x, phones: { ...x.phones, [k]: e.target.value } }))} /></Label>
        ))}
        <SectionTitle>Rumah sakit</SectionTitle>
        <Label text="Nama RS"><Input value={f.rs} onChange={e => set('rs', e.target.value)} /></Label>
        <Label text="Kata kunci di Maps"><Input value={f.rsMaps} onChange={e => set('rsMaps', e.target.value)} /></Label>
        <SectionTitle>Aturan ke RS</SectionTitle>
        <div className="grid grid-cols-3 gap-2">
          {([['interval', 'Jarak ≤ (mnt)', 2, 15, 1], ['duration', 'Durasi ≥ (mnt)', .5, 2, .5], ['window', 'Selama (mnt)', 30, 120, 15]] as const).map(([k, l, mi, ma, st]) => (
            <Label key={k} text={l}><Input type="number" min={mi} max={ma} step={st} value={f.rule[k]} onChange={e => setF(x => ({ ...x, rule: { ...x.rule, [k]: +e.target.value } }))} /></Label>
          ))}
        </div>
        <p className="-mt-1 mb-2 text-[13px] text-muted">Standar 5-1-1. Ikuti arahan dokter/bidan kalau berbeda.</p>
        <SectionTitle>Pesan penyemangat dari suami</SectionTitle>
        <Label text="Satu kalimat per baris"><Textarea value={msgs} onChange={e => setMsgs(e.target.value)} /></Label>
        <Button type="submit" size="lg" className="sticky bottom-2 z-10 w-full">Simpan</Button>
      </form>

      <SectionTitle>Untuk suami: setup HP istri dari jauh</SectionTitle>
      <Card className="bg-gradient-to-br from-lav-soft to-rose-soft">
        <div className="mb-1.5 flex items-center gap-2 font-extrabold"><Link2 className="size-5 text-lav" /> Link setup</div>
        <p className="mb-3 text-sm text-muted">Isi semua di atas lalu <b className="text-ink">Simpan</b>. Kirim link ini ke istri: cukup dibuka di Safari lalu Add to Home Screen, semua nama, nomor, dan kanal kabar langsung terpasang. Jangan bagikan ke orang lain karena berisi nomor telepon.</p>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild variant="lav"><a href={`https://wa.me/?text=${encodeURIComponent(`${saved.wife || 'Sayang'}, buka link ini di Safari ya, lalu tekan Share → Add to Home Screen. Semua sudah aku setting 🤍\n\n${setupLink(saved)}`)}`} target="_blank" rel="noopener"><Send /> Kirim via WA</a></Button>
          <Button variant="secondary" onClick={() => navigator.clipboard?.writeText(setupLink(saved)).then(() => toast('Link disalin'), () => toast('Gagal menyalin'))}><Copy /> Salin link</Button>
        </div>
      </Card>

      <SectionTitle>Kabar otomatis ke suami</SectionTitle>
      <Card>
        <div className="mb-2 flex items-center gap-2 font-extrabold"><BellRing className="size-5 text-lav" /> Kanal rahasia ntfy</div>
        <p className="mb-2 text-sm text-muted">Suami pasang app <b className="text-ink">ntfy</b> (gratis di App Store), lalu langganan nama kanal ini:</p>
        <Button asChild variant="outline" size="sm" className="mb-2 w-full"><a href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">Buka ntfy di App Store</a></Button>
        <div className="rounded-2xl bg-bg p-3 font-mono text-sm break-all select-all">{saved.topic}</div>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          <Button asChild variant="lav"><a href={invite} target="_blank" rel="noopener"><Send /> Kirim ke suami</a></Button>
          <Button variant="secondary" onClick={() => notify('Tes kabar dari Aluna', `Halo ${saved.husband || 'Ayah'}, kalau ini masuk berarti kabar otomatis sudah siap 🤍`, { tags: ['white_check_mark'] }).then(ok => toast(ok ? 'Tes terkirim. Cek HP suami' : 'Gagal. Cek internet'))}><BellRing /> Tes kabar</Button>
        </div>
        <Button variant="ghost" size="sm" className="mt-1.5 w-full" onClick={() => topicC.ask(newTopic)}><RefreshCw /> {topicC.armed ? 'Suami harus langganan ulang. Tekan lagi' : 'Buat kanal baru (kalau bocor)'}</Button>
      </Card>

      <SectionTitle>Latihan</SectionTitle>
      <Card>
        <p className="mb-3 text-sm text-muted">Coba semua alur tanpa bikin keluarga panik. Kabar ke suami diberi label LATIHAN, riwayat latihan terpisah.</p>
        <Button variant="lav" className="w-full" onClick={() => { setPractice(true); onOpenChange(false); onPractice(); toast('Mode Latihan aktif 🧪') }}><FlaskConical /> Mulai Mode Latihan</Button>
      </Card>

      <SectionTitle>Buka app lebih cepat</SectionTitle>
      <Card>
        <div className="mb-1.5 flex items-center gap-2 font-extrabold"><Hand className="size-5 text-rose" /> Back Tap: ketuk belakang HP 2x</div>
        <ol className="list-decimal space-y-1.5 pl-5 text-sm">
          <li>Buka app <b>Shortcuts</b> → + → Add Action → <b>Open URLs</b> → isi <span className="break-all select-all">{location.href.split('#')[0]}</span>. Beri nama "Aluna".</li>
          <li>Buka <b>Settings → Accessibility → Touch → Back Tap → Double Tap</b> → pilih shortcut "Aluna".</li>
        </ol>
      </Card>

      <SectionTitle>Data</SectionTitle>
      <Card>
        <div className="mb-2 flex items-start gap-2 text-sm text-muted"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-ok" /> Semua data hanya tersimpan di HP ini. Yang keluar hanya kabar singkat ke kanal ntfy suami.</div>
        <Button variant="ghost" className="w-full text-bad" onClick={() => wipeC.ask(wipeAll)}><Trash2 /> {wipeC.armed ? 'Semua hilang! Tekan lagi' : 'Hapus semua data'}</Button>
      </Card>
      <p className="mt-4 text-center text-xs text-muted">Aluna Prikitiew v1.1 · dibuat dengan sayang 🤍</p>
    </Sheet>
  )
}
