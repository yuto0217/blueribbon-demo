/**
 * Worker の入口。/api/* だけがここに来る（それ以外は静的なページ）
 */
import { handleAdmin } from './admin.ts'
import { createBooking, getAvailability } from './booking.ts'
import { getImage, getNews, getPlans } from './content.ts'
import { scopedDb } from './db.ts'
import { json } from './http.ts'
import { ensureSchema } from './schema.ts'

export default {
  async fetch(request, rawEnv) {
    // 見本サイトは D1 を共有するため、テーブル名に宿ごとの接頭辞を付けた DB に差し替える（worker/db.ts。DB_PREFIX が空なら何もしない）
    const env: Env = Object.assign(Object.create(rawEnv), { DB: scopedDb(rawEnv.DB, rawEnv.DB_PREFIX) })
    const url = new URL(request.url)
    try {
      await ensureSchema(env.DB)

      if (url.pathname.startsWith('/api/images/') && request.method === 'GET') {
        return await getImage(url.pathname.slice('/api/images/'.length), env)
      }
      if (url.pathname === '/api/availability' && request.method === 'GET') return await getAvailability(url, env)
      if (url.pathname === '/api/bookings' && request.method === 'POST') return await createBooking(request, env)
      if (url.pathname === '/api/plans' && request.method === 'GET') return await getPlans(env)
      if (url.pathname === '/api/news' && request.method === 'GET') return await getNews(url, env)
      if (url.pathname.startsWith('/api/admin/')) {
        return await handleAdmin(request, env, url.pathname.slice('/api/admin/'.length))
      }
      return json({ ok: false, error: 'not_found' }, 404)
    } catch (err) {
      console.error('api error:', err)
      return json({ ok: false, error: 'server_error' }, 500)
    }
  },
} satisfies ExportedHandler<Env>
