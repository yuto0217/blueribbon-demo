/**
 * お客様向けの API
 *   GET  /api/availability?room=western&from=YYYY-MM-DD&to=YYYY-MM-DD  … 日ごとの残り部屋数
 *   POST /api/bookings                                                … 予約の申し込み
 */
import {
  arrivalTimes,
  bookableRange,
  diffDays,
  isDateString,
  isRoomType,
  maxNights,
  nightsOf,
  roomTypes,
  totalPrice,
} from '../src/booking/rules.ts'
import { json, sameOrigin } from './http.ts'

/** 日ごとの残り部屋数（予約できない日は closed: true） */
export async function getAvailability(url: URL, env: Env) {
  const room = url.searchParams.get('room')
  const from = url.searchParams.get('from')
  const to = url.searchParams.get('to')
  if (
    !isRoomType(room) ||
    !isDateString(from) ||
    !isDateString(to) ||
    diffDays(from, to) < 0 ||
    diffDays(from, to) > 100
  ) {
    return json({ ok: false, error: 'bad_request' }, 400)
  }

  const [booked, closed] = await env.DB.batch<{ check_in: string; check_out: string; date: string }>([
    env.DB.prepare(
      `SELECT check_in, check_out FROM bookings
       WHERE status = 'confirmed' AND room_type = ?1 AND check_in <= ?3 AND check_out > ?2`,
    ).bind(room, from, to),
    env.DB.prepare(`SELECT date FROM closed_dates WHERE date BETWEEN ?1 AND ?2`).bind(from, to),
  ])

  const used = new Map<string, number>()
  for (const b of booked.results) {
    for (const night of nightsOf(b.check_in, b.check_out)) used.set(night, (used.get(night) ?? 0) + 1)
  }
  const closedSet = new Set(closed.results.map((c) => c.date))
  const { first, last } = bookableRange()

  const days: Record<string, { remaining: number; closed: boolean }> = {}
  for (const date of nightsOf(from, to).concat(to)) {
    const outOfRange = date < first || date > last
    days[date] = {
      remaining: Math.max(roomTypes[room].inventory - (used.get(date) ?? 0), 0),
      closed: outOfRange || closedSet.has(date),
    }
  }
  return json({ ok: true, days })
}

interface BookingInput {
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
}

const limits = { name: 100, email: 255, phone: 30, message: 1000 }

function parseBooking(body: unknown): BookingInput | string {
  if (typeof body !== 'object' || body === null) return 'bad_request'
  const raw = body as Record<string, unknown>
  const str = (k: string) => (typeof raw[k] === 'string' ? (raw[k] as string).trim() : '')

  // ロボット対策：人には見えない入力欄に何か入っていたら受け付けない
  if (str('website')) return 'bad_request'

  const plan = raw.plan
  const checkIn = raw.checkIn
  const checkOut = raw.checkOut
  const guests = Number(raw.guests)
  if (
    typeof plan !== 'string' ||
    !/^[a-z0-9-]{1,40}$/.test(plan) ||
    !isDateString(checkIn) ||
    !isDateString(checkOut)
  ) {
    return 'bad_request'
  }

  const nights = diffDays(checkIn, checkOut)
  const { first, last } = bookableRange()
  if (nights < 1 || nights > maxNights || checkIn < first || checkIn > last) return 'invalid_dates'
  if (!Number.isInteger(guests)) return 'invalid_guests'

  const input: BookingInput = {
    plan,
    checkIn,
    checkOut,
    guests,
    name: str('name'),
    email: str('email'),
    phone: str('phone'),
    arrival: arrivalTimes.includes(str('arrival')) ? str('arrival') : '',
    message: str('message'),
    lang: ['ja', 'en', 'zh', 'ko'].includes(str('lang')) ? str('lang') : 'ja',
  }
  if (!input.name || input.name.length > limits.name) return 'invalid_name'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || input.email.length > limits.email) return 'invalid_email'
  if (!/^[0-9+\-() ]{6,}$/.test(input.phone) || input.phone.length > limits.phone) return 'invalid_phone'
  if (input.message.length > limits.message) return 'invalid_message'
  return input
}

/** 予約番号（まぎらわしい文字を除いた英数字 8 文字） */
function newCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const s = Array.from(bytes, (b) => chars[b % chars.length]).join('')
  return `SN-${s.slice(0, 4)}-${s.slice(4)}`
}

export async function createBooking(request: Request, env: Env) {
  if (!sameOrigin(request)) return json({ ok: false, error: 'forbidden' }, 403)

  const parsed = parseBooking(await request.json().catch(() => null))
  if (typeof parsed === 'string') return json({ ok: false, error: parsed }, 400)

  // プランと料金は、宿の方が管理画面で決めた今の内容を使う（表示中のプランだけ予約できる）
  const plan = await env.DB.prepare(`SELECT room_type, price FROM plans WHERE id = ?1 AND active = 1`)
    .bind(parsed.plan)
    .first<{ room_type: string; price: number }>()
  if (!plan || !isRoomType(plan.room_type)) return json({ ok: false, error: 'invalid_plan' }, 400)
  const room = plan.room_type
  const rule = roomTypes[room]
  if (parsed.guests < rule.minGuests || parsed.guests > rule.maxGuests) {
    return json({ ok: false, error: 'invalid_guests' }, 400)
  }
  const price = totalPrice(plan.price, parsed.guests, diffDays(parsed.checkIn, parsed.checkOut))
  const code = newCode()

  /*
   * 空室の確認と保存を 1 つの SQL で行う（D1 は書き込みを順番に処理するので、同時に申し込まれても部屋数を超えない）。
   * 泊まる夜ごとに「その夜の予約数が部屋数に達している」か「休館日」なら、何も保存しない。
   */
  const result = await env.DB.prepare(
    `INSERT INTO bookings (code, plan_id, room_type, check_in, check_out, guests, total_price, name, email, phone, arrival, message, lang)
     SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13
     WHERE NOT EXISTS (
       WITH RECURSIVE nights(d) AS (
         SELECT ?4
         UNION ALL SELECT date(d, '+1 day') FROM nights WHERE date(d, '+1 day') < ?5
       )
       SELECT 1 FROM nights
       WHERE d IN (SELECT date FROM closed_dates)
          OR (SELECT COUNT(*) FROM bookings b
              WHERE b.status = 'confirmed' AND b.room_type = ?3 AND b.check_in <= nights.d AND b.check_out > nights.d) >= ?14
     )`,
  )
    .bind(
      code,
      parsed.plan,
      room,
      parsed.checkIn,
      parsed.checkOut,
      parsed.guests,
      price,
      parsed.name,
      parsed.email,
      parsed.phone,
      parsed.arrival,
      parsed.message,
      parsed.lang,
      roomTypes[room].inventory,
    )
    .run()

  if (result.meta.changes !== 1) return json({ ok: false, error: 'full' }, 409)

  return json({
    ok: true,
    booking: {
      code,
      plan: parsed.plan,
      checkIn: parsed.checkIn,
      checkOut: parsed.checkOut,
      guests: parsed.guests,
      totalPrice: price,
    },
  })
}
