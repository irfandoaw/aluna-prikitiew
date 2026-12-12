import { useSyncExternalStore } from 'react'
import { DEFAULT_BAG, DEFAULT_MESSAGES } from './data'
import { MIN, hhmm, mmss, wa62 } from './utils'

const KEY = 'aluna.v1' // same key as v1 so saved data keeps working
const NTFY = 'https://ntfy.sh/'

export type Contraction = { start: number; end: number }
export type Track = { list: Contraction[]; current: number | null; sessionStart: number | null; lastSummary: number; alerted: number }
export type BagItem = { id: string; cat: string; t: string; done: boolean }
export type Notif = { at: number; title: string; message: string; ok: boolean | null; practice: boolean }
export type Phones = { bidan: string; igd: string; mertua: string; ibu: string; suami: string }
export type Settings = {
  wife: string; husband: string; rs: string; rsMaps: string; phones: Phones
  rule: { interval: number; duration: number; window: number }; topic: string; messages: string[]
}
export type State = { settings: Settings; practice: boolean; real: Track; prac: Track; bag: BagItem[]; notifs: Notif[]; importedSetup?: string; hideShare?: boolean }

const uid = () => Math.random().toString(36).slice(2, 10)
const randTopic = () => 'aluna-' + Array.from(crypto.getRandomValues(new Uint8Array(10)), b => 'abcdefghijkmnpqrstuvwxyz23456789'[b % 32]).join('')
export const defaultBag = (): BagItem[] => Object.entries(DEFAULT_BAG).flatMap(([cat, items]) => items.map(t => ({ id: uid(), cat, t, done: false })))
const emptyTrack = (): Track => ({ list: [], current: null, sessionStart: null, lastSummary: 0, alerted: 0 })

function fresh(): State {
  return {
    settings: {
      wife: '', husband: '', rs: 'RS KMNC Rawamangun', rsMaps: 'RS KMNC Rawamangun Jakarta',
      phones: { bidan: '', igd: '', mertua: '', ibu: '', suami: '' },
      rule: { interval: 5, duration: 1, window: 60 }, topic: randTopic(), messages: DEFAULT_MESSAGES.slice(),
    },
    practice: false, real: emptyTrack(), prac: emptyTrack(), bag: defaultBag(), notifs: [],
  }
}

function load(): State {
  const base = fresh()
  try {
    const s = JSON.parse(localStorage.getItem(KEY) || 'null')
    if (!s) return base
    return {
      ...base, ...s,
      settings: { ...base.settings, ...s.settings, phones: { ...base.settings.phones, ...s.settings?.phones }, rule: { ...base.settings.rule, ...s.settings?.rule } },
      real: s.real || base.real, prac: s.prac || base.prac, bag: s.bag || base.bag, notifs: s.notifs || [],
    }
  } catch { return base }
}

let S: State = load()

/* ---------- setup link (husband fills settings, wife opens one link) ---------- */
const b64e = (str: string) => btoa(String.fromCharCode(...new TextEncoder().encode(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
const b64d = (str: string) => new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)))
export function setupLink(s: Settings = S.settings) {
  const { wife, husband, rs, rsMaps, phones, rule, topic, messages } = s
  const url = new URL(location.href); url.hash = ''; url.search = ''
  url.searchParams.set('setup', b64e(JSON.stringify({ wife, husband, rs, rsMaps, phones, rule, topic, messages })))
  return url.toString()
}
export const shareHref = (s: Settings = S.settings) =>
  `https://wa.me/?text=${encodeURIComponent(`${s.wife || 'Sayang'}, buka link ini di Safari ya, lalu tekan Share → Add to Home Screen. Semua sudah aku setting 🤍\n\n${setupLink(s)}`)}`
let justImported = false
try {
  const raw = new URLSearchParams(location.search).get('setup')
  // Import once per link, so later edits on the wife's phone are kept.
  if (raw && raw.slice(0, 64) !== S.importedSetup) {
    const d = JSON.parse(b64d(raw))
    S = { ...S, importedSetup: raw.slice(0, 64), settings: { ...S.settings, ...d, phones: { ...S.settings.phones, ...d.phones }, rule: { ...S.settings.rule, ...d.rule } } }
    try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {}
    justImported = true
  }
} catch {}
export const consumeImported = () => { const v = justImported; justImported = false; return v }
const subs = new Set<() => void>()
function commit(next: State) {
  S = next
  try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {}
  subs.forEach(f => f())
}
const update = (fn: (s: State) => State) => commit(fn(S))
export const getState = () => S
export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => sel(S))
}

/* ---------- derived ---------- */
export const track = (s: State = S) => (s.practice ? s.prac : s.real)
export const wifeName = (s: State = S) => s.settings.wife || 'Bunda'

export type Stats = { n: number; avgInt: number | null; avgDur: number | null; cover: number; intOk: boolean; durOk: boolean; covOk: boolean; met: boolean; near: boolean }
export function stats(t: Track = track(), rule = S.settings.rule): Stats {
  const now = Date.now(), win = rule.window * MIN
  const recent = t.list.filter(c => c.end >= now - win)
  const blank = { cover: 0, intOk: false, durOk: false, covOk: false, met: false, near: false }
  if (recent.length < 2) return { n: recent.length, avgInt: null, avgDur: recent[0] ? recent[0].end - recent[0].start : null, ...blank }
  const ints: number[] = []
  for (let i = 1; i < recent.length; i++) ints.push(recent[i].start - recent[i - 1].start)
  const avgInt = ints.reduce((a, b) => a + b, 0) / ints.length
  const avgDur = recent.reduce((a, c) => a + (c.end - c.start), 0) / recent.length
  const lim = rule.interval * MIN * 1.1
  let first = t.list.length - 1
  while (first > 0 && t.list[first].start - t.list[first - 1].start <= lim) first--
  const cover = t.list[t.list.length - 1].end - t.list[first].start
  const intOk = avgInt <= rule.interval * MIN + 15_000, durOk = avgDur >= rule.duration * MIN - 5_000, covOk = cover >= win * 0.95
  return { n: recent.length, avgInt, avgDur, cover, intOk, durOk, covOk, met: intOk && durOk && covOk, near: intOk && durOk && cover >= win * 0.5 }
}
export function summaryText(st: Stats) {
  if (st.avgInt == null || st.avgDur == null) return `${st.n} kontraksi tercatat.`
  return `Tiap ±${mmss(st.avgInt)} menit, durasi ±${mmss(st.avgDur)}, ${st.n} kontraksi dalam 1 jam terakhir. Teratur sejak ${Math.round(st.cover / MIN)} menit.`
}

/* ---------- toast bus ---------- */
export type Toast = { id: number; msg: string; action?: { label: string; href: string } }
const toastSubs = new Set<(t: Toast) => void>()
export const onToast = (f: (t: Toast) => void) => { toastSubs.add(f); return () => { toastSubs.delete(f) } }
export const toast = (msg: string, action?: Toast['action']) => toastSubs.forEach(f => f({ id: Date.now() + Math.random(), msg, action }))

/* ---------- notify husband ---------- */
export async function notify(title: string, message: string, { priority = 3, tags = [] as string[] } = {}) {
  const practice = S.practice, prefix = practice ? '[LATIHAN] ' : ''
  const entry: Notif = { at: Date.now(), title: prefix + title, message, ok: null, practice }
  update(s => ({ ...s, notifs: [entry, ...s.notifs].slice(0, 40) }))
  let ok = false
  try {
    const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 8000)
    const res = await fetch(NTFY, { method: 'POST', signal: ctl.signal, body: JSON.stringify({ topic: S.settings.topic, title: prefix + title, message, priority, tags: practice ? ['test_tube', ...tags] : tags }) })
    clearTimeout(to); ok = res.ok
  } catch { ok = false }
  update(s => ({ ...s, notifs: s.notifs.map(n => (n.at === entry.at && n.title === entry.title ? { ...n, ok } : n)) }))
  if (!ok) {
    const ph = S.settings.phones.suami
    toast('Kabar ke suami gagal terkirim', ph ? { label: 'Kirim via WA', href: `https://wa.me/${wa62(ph)}?text=${encodeURIComponent(`${prefix}${title}\n${message}`)}` } : undefined)
  }
  return ok
}

/* ---------- actions ---------- */
const setTrack = (fn: (t: Track) => Track) => update(s => (s.practice ? { ...s, prac: fn(s.prac) } : { ...s, real: fn(s.real) }))

export function tapContraction() {
  const now = Date.now(), t = track()
  if (!t.current) {
    const last = t.list[t.list.length - 1]
    const newSession = !last || now - last.end > 120 * MIN
    setTrack(t => ({ ...t, current: now, ...(newSession ? { sessionStart: now, lastSummary: now, alerted: 0 } : {}) }))
    if (newSession) notify(`${wifeName()} mulai mencatat kontraksi`, `Kontraksi pertama dimulai pukul ${hhmm(now)}. Aku kabari lagi tiap 30 menit.`, { tags: ['hourglass_flowing_sand'] })
    return 'start' as const
  }
  const next: Track = { ...t, list: [...t.list, { start: t.current, end: now }], current: null }
  const st = stats(next)
  if (st.met && (!next.alerted || now - next.alerted > 60 * MIN)) {
    next.alerted = now; next.lastSummary = now
    notify('Pola 5-1-1 tercapai. Waktunya ke RS', summaryText(st), { priority: 5, tags: ['rotating_light'] })
  } else if (now - next.lastSummary >= 30 * MIN) {
    next.lastSummary = now
    notify(`Ringkasan kontraksi ${wifeName()}`, summaryText(st), { tags: ['bar_chart'] })
  }
  setTrack(() => next)
  return 'end' as const
}

export const danger = (kind: string) =>
  notify(`TANDA BAHAYA: ${kind}`, `${wifeName()} menekan tanda bahaya "${kind}" pukul ${hhmm(Date.now())}. Segera menuju ${S.settings.rs}.`, { priority: 5, tags: ['sos'] })

export function journey(kind: 'go' | 'arrive') {
  if (kind === 'go') notify(`${wifeName()} berangkat ke RS`, `Berangkat pukul ${hhmm(Date.now())} menuju ${S.settings.rs}. ${summaryText(stats())}`, { priority: 4, tags: ['car'] })
  else notify(`${wifeName()} sudah sampai RS`, `Tiba di ${S.settings.rs} pukul ${hhmm(Date.now())}. Doakan lancar ya 🤍`, { priority: 4, tags: ['hospital'] })
  toast(kind === 'go' ? 'Hati-hati di jalan. Suami sudah dikabari 🤍' : 'Alhamdulillah sampai. Suami sudah dikabari 🤍')
}

export const toggleBag = (id: string) => update(s => ({ ...s, bag: s.bag.map(i => (i.id === id ? { ...i, done: !i.done } : i)) }))
export const removeBag = (id: string) => update(s => ({ ...s, bag: s.bag.filter(i => i.id !== id) }))
export const addBag = (cat: string, t: string) => update(s => ({ ...s, bag: [...s.bag, { id: uid(), cat, t, done: false }] }))
export const resetBag = () => update(s => ({ ...s, bag: defaultBag() }))
export const saveSettings = (settings: Settings) => update(s => ({ ...s, settings }))
export const hideShareCard = () => update(s => ({ ...s, hideShare: true }))
export const newTopic = () => update(s => ({ ...s, settings: { ...s.settings, topic: randTopic() } }))
export const setPractice = (on: boolean) => update(s => ({ ...s, practice: on, prac: on ? s.prac : emptyTrack(), notifs: on ? s.notifs : s.notifs }))
export const clearHistory = () => update(s => (s.practice ? { ...s, prac: emptyTrack(), notifs: s.notifs.filter(n => !n.practice) } : { ...s, real: emptyTrack() }))
export const wipeAll = () => { try { localStorage.removeItem(KEY) } catch {}; location.reload() }
export function simulate() {
  const now = Date.now(), list: Contraction[] = []
  for (let m = 62; m >= 2; m -= 4.6) { const st = now - m * MIN; list.push({ start: st, end: st + 62_000 + Math.random() * 8_000 }) }
  update(s => ({ ...s, prac: { list, current: null, sessionStart: list[0].start, lastSummary: now, alerted: 0 } }))
  toast('1 jam kontraksi palsu dibuat. Tekan tombol besar 2x untuk memicu 5-1-1')
}
