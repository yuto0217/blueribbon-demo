/**
 * 宿の方が管理画面で更新する情報（宿泊プラン・お知らせ・お知らせの写真）の API
 *
 * だれでも見られるもの
 *   GET  /api/plans                  … 表示中のプラン
 *   GET  /api/news?limit=3           … 公開中のお知らせ（新しい順）
 *   GET  /api/images/news/<id>.webp  … お知らせの写真
 * 管理画面から（ログインが必要。admin.ts から呼ぶ）
 *   GET  /api/admin/plans · POST /api/admin/plans · POST /api/admin/plans/:id
 *   GET  /api/admin/news  · POST /api/admin/news  · POST /api/admin/news/:id · POST /api/admin/news/:id/delete
 *   POST /api/admin/images           … 写真のアップロード（本文はファイルそのもの）
 * 写真は D1 の images テーブルに保存する
 */
import { contentLangs, contentLimits, type Localized, type News, type Plan } from '../src/booking/content.ts'
import { defaultRoomType, isDateString, isRoomType, todayJst } from '../src/booking/rules.ts'
import { json } from './http.ts'

/* ---------- データベースの行 ⇔ 画面で使う形 ---------- */

type Row = Record<string, unknown>

function localized(row: Row, field: string): Localized {
  const text: Localized = { ja: String(row[`${field}_ja`] ?? '') }
  for (const lang of contentLangs) {
    const v = row[`${field}_${lang}`]
    if (lang !== 'ja' && typeof v === 'string' && v) text[lang] = v
  }
  return text
}

function toPlan(row: Row): Plan {
  return {
    id: String(row.id),
    room: isRoomType(row.room_type) ? row.room_type : defaultRoomType,
    price: Number(row.price),
    name: localized(row, 'name'),
    desc: localized(row, 'desc'),
    sortOrder: Number(row.sort_order),
    active: row.active === 1,
  }
}

const imageUrl = (key: unknown) => (typeof key === 'string' && key ? `/api/images/${key}` : null)

function toNews(row: Row): News {
  return {
    id: Number(row.id),
    date: String(row.date),
    title: localized(row, 'title'),
    body: localized(row, 'body'),
    image: imageUrl(row.image_key),
    published: row.published === 1,
  }
}

/** 4言語の入力を取り出す。日本語は必須。長すぎたら null */
function readLocalized(value: unknown, max: number, required: boolean): Localized | null {
  const obj = (typeof value === 'object' && value !== null ? value : {}) as Record<string, unknown>
  const text: Localized = { ja: '' }
  for (const lang of contentLangs) {
    const v = typeof obj[lang] === 'string' ? (obj[lang] as string).trim() : ''
    if (v.length > max) return null
    if (lang === 'ja') text.ja = v
    else if (v) text[lang] = v
  }
  if (required && !text.ja) return null
  return text
}

/** データベースの _ja・_en・_zh・_ko の列に入れる値（空欄は null） */
const columns = (text: Localized) => [text.ja, text.en ?? null, text.zh ?? null, text.ko ?? null]

/* ---------- だれでも見られるもの ---------- */

export async function getPlans(env: Env) {
  const { results } = await env.DB.prepare(`SELECT * FROM plans WHERE active = 1 ORDER BY sort_order, id`).all<Row>()
  return json({ ok: true, plans: results.map(toPlan) })
}

export async function getNews(url: URL, env: Env) {
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit')) || 50, 1), 50)
  // 公開中で、表示する日付が今日以前のもの
  const { results } = await env.DB.prepare(
    `SELECT * FROM news WHERE published = 1 AND date <= ?1 ORDER BY date DESC, id DESC LIMIT ?2`,
  )
    .bind(todayJst(), limit)
    .all<Row>()
  return json({ ok: true, news: results.map(toNews) })
}

export async function getImage(key: string, env: Env) {
  if (!/^news\/[a-f0-9-]{36}\.(webp|jpg|png)$/.test(key)) return new Response('Not found', { status: 404 })
  const row = await env.DB.prepare(`SELECT content_type, data FROM images WHERE key = ?1`)
    .bind(key)
    .first<{ content_type: string; data: ArrayBuffer | number[] }>()
  if (!row) return new Response('Not found', { status: 404 })
  // D1 は BLOB を数値の配列で返すことがあるので、どちらの形でもバイト列にする
  return new Response(new Uint8Array(row.data), {
    headers: {
      'Content-Type': row.content_type,
      // 写真は差し替えるとキーが変わるので、長くキャッシュしてよい
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}

/* ---------- 管理画面から ---------- */

/** 管理画面の「プラン・料金」「お知らせ」「写真」の API。該当しなければ null を返す */
export async function handleContentAdmin(request: Request, env: Env, path: string): Promise<Response | null> {
  const isWrite = request.method === 'POST'

  // プラン
  if (path === 'plans' && request.method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM plans ORDER BY sort_order, id`).all<Row>()
    return json({ ok: true, plans: results.map(toPlan) })
  }
  const planMatch = path.match(/^plans(?:\/([a-z0-9-]{1,40}))?$/)
  if (planMatch && isWrite) return savePlan(request, env, planMatch[1] ?? null)

  // お知らせ
  if (path === 'news' && request.method === 'GET') {
    const { results } = await env.DB.prepare(`SELECT * FROM news ORDER BY date DESC, id DESC`).all<Row>()
    return json({ ok: true, news: results.map(toNews) })
  }
  const newsDelete = path.match(/^news\/(\d+)\/delete$/)
  if (newsDelete && isWrite) return deleteNews(env, Number(newsDelete[1]))
  const newsMatch = path.match(/^news(?:\/(\d+))?$/)
  if (newsMatch && isWrite) return saveNews(request, env, newsMatch[1] ? Number(newsMatch[1]) : null)

  // 写真
  if (path === 'images' && isWrite) return uploadImage(request, env)

  return null
}

async function savePlan(request: Request, env: Env, id: string | null) {
  const body = (await request.json().catch(() => null)) as Row | null
  if (!body) return json({ ok: false, error: 'bad_request' }, 400)
  const name = readLocalized(body.name, contentLimits.planName, true)
  const desc = readLocalized(body.desc, contentLimits.planDesc, false)
  const price = Number(body.price)
  const sortOrder = Number(body.sortOrder ?? 0)
  if (!name) return json({ ok: false, error: 'invalid_name' }, 400)
  if (!desc) return json({ ok: false, error: 'invalid_desc' }, 400)
  if (!Number.isInteger(price) || price < 0 || price > contentLimits.maxPrice) {
    return json({ ok: false, error: 'invalid_price' }, 400)
  }
  if (!isRoomType(body.room)) return json({ ok: false, error: 'invalid_room' }, 400)
  if (!Number.isInteger(sortOrder) || Math.abs(sortOrder) > 100000)
    return json({ ok: false, error: 'invalid_order' }, 400)
  const active = body.active === false ? 0 : 1

  const values = [body.room, price, ...columns(name), ...columns(desc), sortOrder, active]
  if (id === null) {
    const newId = `plan-${crypto.randomUUID().slice(0, 8)}`
    await env.DB.prepare(
      `INSERT INTO plans (room_type, price, name_ja, name_en, name_zh, name_ko, desc_ja, desc_en, desc_zh, desc_ko, sort_order, active, updated_at, id)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, datetime('now'), ?13)`,
    )
      .bind(...values, newId)
      .run()
    return json({ ok: true, id: newId })
  }
  const result = await env.DB.prepare(
    `UPDATE plans SET room_type = ?1, price = ?2, name_ja = ?3, name_en = ?4, name_zh = ?5, name_ko = ?6,
       desc_ja = ?7, desc_en = ?8, desc_zh = ?9, desc_ko = ?10, sort_order = ?11, active = ?12, updated_at = datetime('now')
     WHERE id = ?13`,
  )
    .bind(...values, id)
    .run()
  return result.meta.changes === 1 ? json({ ok: true, id }) : json({ ok: false, error: 'not_found' }, 404)
}

async function saveNews(request: Request, env: Env, id: number | null) {
  const body = (await request.json().catch(() => null)) as Row | null
  if (!body) return json({ ok: false, error: 'bad_request' }, 400)
  const title = readLocalized(body.title, contentLimits.newsTitle, true)
  const text = readLocalized(body.body, contentLimits.newsBody, true)
  const date = body.date
  if (!title) return json({ ok: false, error: 'invalid_title' }, 400)
  if (!text) return json({ ok: false, error: 'invalid_body' }, 400)
  if (!isDateString(date)) return json({ ok: false, error: 'invalid_date' }, 400)
  // 写真は、この API でアップロードしたもの（news/…）だけを受け付ける
  const imageKey =
    typeof body.imageKey === 'string' && /^news\/[a-f0-9-]{36}\.(webp|jpg|png)$/.test(body.imageKey)
      ? body.imageKey
      : null
  const published = body.published === false ? 0 : 1
  const values = [date, ...columns(title), ...columns(text), imageKey, published]

  if (id === null) {
    const result = await env.DB.prepare(
      `INSERT INTO news (date, title_ja, title_en, title_zh, title_ko, body_ja, body_en, body_zh, body_ko, image_key, published, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, datetime('now'))`,
    )
      .bind(...values)
      .run()
    return json({ ok: true, id: result.meta.last_row_id })
  }

  const old = await env.DB.prepare(`SELECT image_key FROM news WHERE id = ?1`)
    .bind(id)
    .first<{ image_key: string | null }>()
  if (!old) return json({ ok: false, error: 'not_found' }, 404)
  await env.DB.prepare(
    `UPDATE news SET date = ?1, title_ja = ?2, title_en = ?3, title_zh = ?4, title_ko = ?5,
       body_ja = ?6, body_en = ?7, body_zh = ?8, body_ko = ?9, image_key = ?10, published = ?11, updated_at = datetime('now')
     WHERE id = ?12`,
  )
    .bind(...values, id)
    .run()
  // 写真を差し替えた・外したときは、前の写真を消す
  if (old.image_key && old.image_key !== imageKey) await deleteImage(env, old.image_key)
  return json({ ok: true, id })
}

async function deleteNews(env: Env, id: number) {
  const old = await env.DB.prepare(`SELECT image_key FROM news WHERE id = ?1`)
    .bind(id)
    .first<{ image_key: string | null }>()
  if (!old) return json({ ok: false, error: 'not_found' }, 404)
  await env.DB.prepare(`DELETE FROM news WHERE id = ?1`).bind(id).run()
  if (old.image_key) await deleteImage(env, old.image_key)
  return json({ ok: true })
}

function deleteImage(env: Env, key: string) {
  return env.DB.prepare(`DELETE FROM images WHERE key = ?1`).bind(key).run()
}

/** 中身の先頭のバイトで画像の種類を確かめる（拡張子や申告された種類は信用しない） */
function detectImage(bytes: Uint8Array): { ext: string; type: string } | null {
  const has = (offset: number, sig: number[]) => sig.every((b, i) => bytes[offset + i] === b)
  if (has(0, [0x52, 0x49, 0x46, 0x46]) && has(8, [0x57, 0x45, 0x42, 0x50])) return { ext: 'webp', type: 'image/webp' }
  if (has(0, [0xff, 0xd8, 0xff])) return { ext: 'jpg', type: 'image/jpeg' }
  if (has(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { ext: 'png', type: 'image/png' }
  return null
}

async function uploadImage(request: Request, env: Env) {
  const length = Number(request.headers.get('Content-Length') ?? 0)
  if (length > contentLimits.image) return json({ ok: false, error: 'too_large' }, 413)
  const bytes = new Uint8Array(await request.arrayBuffer())
  if (bytes.byteLength === 0 || bytes.byteLength > contentLimits.image)
    return json({ ok: false, error: 'too_large' }, 413)
  const kind = detectImage(bytes)
  if (!kind) return json({ ok: false, error: 'not_image' }, 400)

  const key = `news/${crypto.randomUUID()}.${kind.ext}`
  await env.DB.prepare(`INSERT INTO images (key, content_type, data) VALUES (?1, ?2, ?3)`)
    .bind(key, kind.type, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
    .run()
  return json({ ok: true, key, url: imageUrl(key) })
}
