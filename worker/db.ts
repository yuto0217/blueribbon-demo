/**
 * 見本サイトどうしで1つの D1 データベースを共有するための仕組み。
 *
 * Cloudflare の無料プランでは D1 は10個までのため、見本サイトは1つの D1（wrangler.jsonc の database_id）を共有し、
 * テーブル名の頭に宿ごとの接頭辞（wrangler.jsonc の vars の DB_PREFIX。例：uoiwa → uoiwa_plans）を付けて分ける。
 * SQL はこれまでどおり bookings・plans などの名前で書けば、ここで接頭辞付きの名前に置き換わる。
 * DB_PREFIX が空なら置き換えない（宿ごとに専用の D1 を使う本番サイト向け）。
 */
const TABLES = ['bookings', 'closed_dates', 'plans', 'news', 'images']
const TABLE_RE = new RegExp(`\\b(${TABLES.join('|')})\\b`, 'g')
const INDEX_RE = /\bidx_(\w+)/g

/** SQL の中のテーブル名・インデックス名に接頭辞を付ける（'…' の文字列の中は変えない） */
export function prefixTables(sql: string, prefix: string): string {
  if (!prefix) return sql
  return sql
    .split(/('(?:[^']|'')*')/)
    .map((part, i) => (i % 2 === 1 ? part : part.replace(TABLE_RE, `${prefix}_$1`).replace(INDEX_RE, `idx_${prefix}_$1`)))
    .join('')
}

/** env.DB の代わりに使う D1（prepare・exec の SQL のテーブル名に接頭辞を付ける） */
export function scopedDb(db: D1Database, prefix: string | undefined): D1Database {
  const p = (prefix ?? '').trim()
  if (!p) return db
  if (!/^[a-z][a-z0-9_]*$/.test(p)) throw new Error(`DB_PREFIX が不正です: ${p}`)
  return new Proxy(db, {
    get(target, key) {
      if (key === 'prepare') return (sql: string) => target.prepare(prefixTables(sql, p))
      if (key === 'exec') return (sql: string) => target.exec(prefixTables(sql, p))
      const value = Reflect.get(target, key, target)
      return typeof value === 'function' ? value.bind(target) : value
    },
  })
}
