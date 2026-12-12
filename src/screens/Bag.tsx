import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Baby, Check, FileText, Package, Pencil, Plus, RotateCcw, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Ring, useConfirm } from '@/components/bits'
import { DEFAULT_BAG } from '@/lib/data'
import { addBag, removeBag, resetBag, toggleBag, useStore } from '@/lib/store'
import { cn } from '@/lib/utils'

const CAT_ICON: Record<string, typeof FileText> = { 'Dokumen': FileText, 'Untuk Ibu': Sparkles, 'Untuk Bayi': Baby, 'Lainnya': Package }

export function Bag() {
  const bag = useStore(s => s.bag)
  const [editing, setEditing] = useState(false)
  const reset = useConfirm()
  const cats = [...new Set([...Object.keys(DEFAULT_BAG), ...bag.map(i => i.cat)])]
  const done = bag.filter(i => i.done).length, pct = bag.length ? done / bag.length : 0

  return (
    <div>
      <header className="mb-5 flex items-center justify-between">
        <div><div className="text-sm font-semibold text-muted">Siapkan sebelum minggu 36</div><h1 className="text-[28px] font-black tracking-tight">Tas RS</h1></div>
        <Button variant={editing ? 'lav' : 'outline'} size="sm" className={editing ? '' : 'border-0 shadow-soft'} onClick={() => setEditing(e => !e)}>
          {editing ? <><Check /> Selesai</> : <><Pencil /> Ubah</>}
        </Button>
      </header>

      <Card className="mb-4 flex items-center gap-4">
        <Ring value={pct} size={74} stroke={8}><span className="tabular text-lg font-black">{Math.round(pct * 100)}%</span></Ring>
        <div>
          <div className="text-lg font-black">{pct === 1 ? 'Tas siap! 🎉' : pct > .6 ? 'Hampir siap 💪' : 'Pelan-pelan dicicil 🌷'}</div>
          <div className="text-sm text-muted">{done} dari {bag.length} barang sudah masuk tas</div>
        </div>
      </Card>

      {cats.map(cat => {
        const items = bag.filter(i => i.cat === cat), d = items.filter(i => i.done).length
        const Icon = CAT_ICON[cat] || Package
        return (
          <Card key={cat} className="mb-4">
            <div className="mb-1 flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-xl bg-rose-soft text-rose"><Icon className="size-[18px]" /></span>
              <h3 className="flex-1 text-[17px] font-extrabold">{cat}</h3>
              <span className={cn('rounded-full px-2.5 py-1 text-xs font-extrabold', d === items.length && items.length ? 'bg-ok-soft text-ok' : 'bg-bg-2 text-muted')}>{d}/{items.length}</span>
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {items.map(i => (
                  <motion.li key={i.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="border-t border-line first:border-0">
                    <div className="flex items-center gap-3 py-2.5">
                      <button onClick={() => !editing && toggleBag(i.id)} className="flex flex-1 items-center gap-3 text-left" aria-pressed={i.done}>
                        <motion.span animate={{ scale: i.done ? [1, 1.25, 1] : 1 }} transition={{ duration: .3 }}
                          className={cn('grid size-7 shrink-0 place-items-center rounded-[9px] border-[2.5px] transition-colors', i.done ? 'border-lav bg-lav text-white' : 'border-lav/40')}>
                          {i.done && <Check className="size-4" strokeWidth={3.5} />}
                        </motion.span>
                        <span className={cn('transition-colors', i.done && 'text-muted line-through')}>{i.t}</span>
                      </button>
                      {editing && <button onClick={() => removeBag(i.id)} aria-label="Hapus" className="grid size-9 place-items-center rounded-xl bg-bad-soft text-bad"><X className="size-4" /></button>}
                    </div>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
            {editing && <AddRow cat={cat} />}
          </Card>
        )
      })}
      <Button variant="ghost" className="w-full" onClick={() => reset.ask(resetBag)}><RotateCcw /> {reset.armed ? 'Yakin? Tekan lagi' : 'Kembalikan ke daftar standar'}</Button>
    </div>
  )
}

function AddRow({ cat }: { cat: string }) {
  const [v, setV] = useState('')
  return (
    <form className="mt-2 flex gap-2" onSubmit={e => { e.preventDefault(); if (v.trim()) { addBag(cat, v.trim()); setV('') } }}>
      <Input value={v} onChange={e => setV(e.target.value)} placeholder="Tambah barang…" maxLength={60} />
      <Button type="submit" variant="lav" size="icon" aria-label="Tambah"><Plus /></Button>
    </form>
  )
}
