/**
 * 宿の方が使う管理画面の API（/api/admin/*）。パスワードでログインし、署名付きの Cookie で本人と確かめる。
 *   POST /api/admin/login                 … ログイン（{ password }）
 *   POST /api/admin/logout                … ログアウト
 *   GET  /api/admin/session               … ログインしているか
 *   GET  /api/admin/bookings?from=&to=    … 期間内の予約（キャンセル済みも含む）と休館日
 *   POST /api/admin/bookings/:code/cancel … 予約をキャンセル扱いにする
 *   POST /api/admin/closed                … 休館日の設定・解除（{ date, closed }）
 *   プラン・料金、お知らせ、写真の API は worker/content.ts
 */
import { isDateString } from '../src/booking/rules.ts'
import { handleContentAdmin } from './content.ts'
import { json, sameOrigin } from './http.ts'

const COOKIE = 'blueribbon_admin'
const SESSION_HOURS = 12

const encoder = new TextEncoder()

async function hmac(secret: string, data: string) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ])
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data))
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

/** 長さや中身で処理時間が変わらない比較（パスワードの推測を防ぐ） */
async function safeEqual(a: string, b: string) {
  const [ha, hb] = await Promise.all([hmac('compare', a), hmac('compare', b)])
  let diff = ha.length ^ hb.length
  for (let i = 0; i < Math.min(ha.length, hb.length); i++) diff |= ha.charCodeAt(i) ^ hb.charCodeAt(i)
  return diff === 0
}

/** Cookie の中身は「有効期限.署名」。署名にはパスワードを使うので、パスワードを変えると全員ログアウトになる */
async function isLoggedIn(request: Request, password: string) {
  const cookie = request.headers.get('Cookie') ?? ''
  const value = cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${COOKIE}=`))
    ?.slice(COOKIE.length + 1)
  if (!value) return false
  const [expires, sig] = value.split('.')
  if (!expires || !sig || Number(expires) < Date.now()) return false
  return safeEqual(sig, await hmac(password, `admin:${expires}`))
}

function sessionCookie(value: string, maxAge: number) {
  return `${COOKIE}=${value}; Path=/api/admin; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`
}

export async function handleAdmin(request: Request, env: Env, path: string) {
  const password = env.ADMIN_PASSWORD
  if (!password) return json({ ok: false, error: 'not_configured' }, 503)

  const isWrite = request.method === 'POST'
  if (isWrite && !sameOrigin(request)) return json({ ok: false, error: 'forbidden' }, 403)

  if (path === 'login' && isWrite) {
    const body = (await request.json().catch(() => null)) as { password?: unknown } | null
    const ok = typeof body?.password === 'string' && (await safeEqual(body.password, password))
    if (!ok) {
      await new Promise((r) => setTimeout(r, 800)) // 連続で試されにくくする
      return json({ ok: false, error: 'wrong_password' }, 401)
    }
    const expires = Date.now() + SESSION_HOURS * 60 * 60 * 1000
    const value = `${expires}.${await hmac(password, `admin:${expires}`)}`
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie(value, SESSION_HOURS * 60 * 60) })
  }

  if (path === 'logout' && isWrite) {
    return json({ ok: true }, 200, { 'Set-Cookie': sessionCookie('', 0) })
  }

  if (!(await isLoggedIn(request, password))) return json({ ok: false, error: 'unauthorized' }, 401)

  if (path === 'session') return json({ ok: true })

  if (path === 'bookings' && request.method === 'GET') {
    const url = new URL(request.url)
    const from = url.searchParams.get('from')
    const to = url.searchParams.get('to')
    if (!isDateString(from) || !isDateString(to)) return json({ ok: false, error: 'bad_request' }, 400)
    const [bookings, closed] = await env.DB.batch([
      env.DB.prepare(
        `SELECT code, status, plan_id, room_type, check_in, check_out, guests, total_price, name, email, phone, arrival, message, lang, created_at, cancelled_at
         FROM bookings WHERE check_in <= ?2 AND check_out > ?1 ORDER BY check_in, created_at`,
      ).bind(from, to),
      env.DB.prepare(`SELECT date FROM closed_dates WHERE date BETWEEN ?1 AND ?2 ORDER BY date`).bind(from, to),
    ])
    return json({
      ok: true,
      bookings: bookings.results,
      closed: closed.results.map((c) => (c as { date: string }).date),
    })
  }

  const cancel = path.match(/^bookings\/([A-Z0-9-]{1,20})\/cancel$/)
  if (cancel && isWrite) {
    const result = await env.DB.prepare(
      `UPDATE bookings SET status = 'cancelled', cancelled_at = datetime('now') WHERE code = ?1 AND status = 'confirmed'`,
    )
      .bind(cancel[1])
      .run()
    return result.meta.changes === 1 ? json({ ok: true }) : json({ ok: false, error: 'not_found' }, 404)
  }

  if (path === 'closed' && isWrite) {
    const body = (await request.json().catch(() => null)) as { date?: unknown; closed?: unknown } | null
    if (!isDateString(body?.date) || typeof body?.closed !== 'boolean')
      return json({ ok: false, error: 'bad_request' }, 400)
    await env.DB.prepare(
      body.closed
        ? `INSERT OR IGNORE INTO closed_dates (date) VALUES (?1)`
        : `DELETE FROM closed_dates WHERE date = ?1`,
    )
      .bind(body.date)
      .run()
    return json({ ok: true })
  }

  // プラン・料金、お知らせ、写真（worker/content.ts）
  const contentResponse = await handleContentAdmin(request, env, path)
  if (contentResponse) return contentResponse

  return json({ ok: false, error: 'not_found' }, 404)
}
