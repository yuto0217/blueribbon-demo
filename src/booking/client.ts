/** 予約ページ・管理画面から API を呼ぶ処理と、表示用の小さな関数 */
import { fewRoomsThreshold } from './rules'

export type DayAvailability = { remaining: number; closed: boolean }

export type Mark = 'available' | 'few' | 'full' | 'closed'

export function markOf(day: DayAvailability | undefined): Mark {
  if (!day || day.closed) return 'closed'
  if (day.remaining <= 0) return 'full'
  if (day.remaining <= fewRoomsThreshold) return 'few'
  return 'available'
}

export async function fetchAvailability(room: string, from: string, to: string) {
  const res = await fetch(`/api/availability?room=${room}&from=${from}&to=${to}`)
  const data = (await res.json()) as { ok: boolean; days?: Record<string, DayAvailability> }
  if (!res.ok || !data.ok || !data.days) throw new Error('availability')
  return data.days
}

export interface BookingRequest {
  /** プランの ID（管理画面で作ったもの） */
  plan: string
  checkIn: string
  checkOut: string
  guests: number
  name: string
  email: string
  phone: string
  arrival: string
  message: string
  lang: string
  /** ロボット対策の見えない入力欄（人は空のまま送る） */
  website: string
}

export interface BookingResult {
  code: string
  plan: string
  checkIn: string
  checkOut: string
  guests: number
  totalPrice: number
}

export async function postBooking(body: BookingRequest) {
  const res = await fetch('/api/bookings', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const data = (await res.json().catch(() => null)) as { ok: boolean; error?: string; booking?: BookingResult } | null
  if (data?.ok && data.booking) return { ok: true as const, booking: data.booking }
  return { ok: false as const, error: data?.error ?? 'server_error' }
}

/** "{n}泊" のような文章の {名前} を置き換える */
export function fill(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))
}

export function formatYen(value: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: 'JPY' }).format(value)
}

/** "2026-12-24" → 「12月24日(木)」など、その言語の書き方にする */
export function formatDate(date: string, locale: string, withYear = false) {
  return new Intl.DateTimeFormat(locale, {
    timeZone: 'UTC',
    year: withYear ? 'numeric' : undefined,
    month: 'short',
    day: 'numeric',
    weekday: 'short',
  }).format(new Date(`${date}T00:00:00Z`))
}

export function formatMonth(month: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { timeZone: 'UTC', year: 'numeric', month: 'long' }).format(
    new Date(`${month}-01T00:00:00Z`),
  )
}

/** "2026-12" の月の日付一覧（カレンダーの先頭の空きマスの数も返す。日曜始まり） */
export function monthDays(month: string) {
  const first = new Date(`${month}-01T00:00:00Z`)
  const lead = first.getUTCDay()
  const count = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate()
  const days = Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)
  return { lead, days }
}

export function addMonths(month: string, n: number) {
  const d = new Date(`${month}-01T00:00:00Z`)
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.toISOString().slice(0, 7)
}

export function weekdayLabels(locale: string) {
  // 2026-11-01 は日曜日
  return Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { timeZone: 'UTC', weekday: 'short' }).format(new Date(Date.UTC(2026, 10, 1 + i))),
  )
}
