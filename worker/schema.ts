/**
 * データベース（D1）のテーブル。初回のアクセスで作る（すでにあれば何もしない）。
 * 既存のテーブルに列を足すときは、下の statements の最後に ALTER TABLE を追記する（書き換えない）。
 */
const statements = [
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    status TEXT NOT NULL DEFAULT 'confirmed',
    plan_id TEXT NOT NULL,
    room_type TEXT NOT NULL,
    check_in TEXT NOT NULL,
    check_out TEXT NOT NULL,
    guests INTEGER NOT NULL,
    total_price INTEGER NOT NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    arrival TEXT NOT NULL DEFAULT '',
    message TEXT NOT NULL DEFAULT '',
    lang TEXT NOT NULL DEFAULT 'ja',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    cancelled_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_room_dates ON bookings (room_type, status, check_in, check_out)`,
  `CREATE TABLE IF NOT EXISTS closed_dates (date TEXT PRIMARY KEY)`,

  // 宿泊プラン（宿の方が管理画面で変える）。削除はせず active = 0 で非表示にする（過去の予約が plan_id で参照するため）
  `CREATE TABLE IF NOT EXISTS plans (
    id TEXT PRIMARY KEY,
    room_type TEXT NOT NULL,
    price INTEGER NOT NULL,
    name_ja TEXT NOT NULL, name_en TEXT, name_zh TEXT, name_ko TEXT,
    desc_ja TEXT NOT NULL DEFAULT '', desc_en TEXT, desc_zh TEXT, desc_ko TEXT,
    sort_order INTEGER NOT NULL DEFAULT 0,
    active INTEGER NOT NULL DEFAULT 1,
    updated_at TEXT
  )`,
  // 最初から入れておくプラン（公式の宿泊プランの通常の大人1名の料金。サービス料込・消費税別。すでにあれば何もしない。宿の方が変えた内容は上書きしない）
  `INSERT OR IGNORE INTO plans (id, room_type, price, name_ja, name_en, desc_ja, desc_en, sort_order) VALUES
    ('dinner', 'western', 9500, '1泊2食付き', 'Dinner and breakfast',
      '手作りのフレンチのコースの夕食と、朝食が付きます。通常の大人1名の料金です（サービス料込・消費税別。休前日10,500円、ハイシーズン11,500円、トップシーズン12,500円）。バス・トイレ付きのお部屋は1,150円、洗面・トイレ付きのお部屋は1,000円が加わります。',
      'Includes a homemade French course dinner and breakfast. Regular price per adult (service charge included, tax excluded; ¥10,500 on nights before holidays, ¥11,500 in high season, ¥12,500 in peak season). Rooms with a bath and toilet are ¥1,150 extra, and rooms with a washbasin and toilet ¥1,000 extra.', 10),
    ('wakasagi', 'western', 9000, 'わかさぎ釣りプラン（1泊2食付き）', 'Smelt fishing plan (dinner and breakfast)',
      '公式サイト限定の割引プランです。当日釣ったわかさぎをお持ちいただければ、夕食で天ぷらにします。ドーム船の料金は別です。ショルダーシーズンは10,000円、ハイ・トップシーズンはお休みです（サービス料込・消費税別）。7・8月はわかさぎ釣りが禁漁です。',
      'A discounted plan available only on our website. Bring the smelt you caught that day and we will make tempura for dinner. Boat fees are separate. ¥10,000 in shoulder season; not available in high and peak seasons (service charge included, tax excluded). Smelt fishing is closed in July and August.', 20),
    ('speedway', 'western', 9000, '富士スピードウェイプラン（1泊2食付き）', 'Fuji Speedway plan (dinner and breakfast)',
      '公式サイト限定の割引プランです。宿から富士スピードウェイまでは、三国峠・明神峠を回って約20分です（サービス料込・消費税別）。',
      'A discounted plan available only on our website. Fuji Speedway is about 20 minutes away via the Mikuni and Myojin passes (service charge included, tax excluded).', 30)`,

  // お知らせ（写真は下の images テーブルに保存し、image_key にそのキーを入れる）
  `CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    title_ja TEXT NOT NULL, title_en TEXT, title_zh TEXT, title_ko TEXT,
    body_ja TEXT NOT NULL, body_en TEXT, body_zh TEXT, body_ko TEXT,
    image_key TEXT,
    published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS idx_news_published_date ON news (published, date)`,

  // お知らせの写真（ブラウザで縮小した WebP など。D1 の1件あたりの上限は 2MB なので、1.5MB までにしている）
  `CREATE TABLE IF NOT EXISTS images (
    key TEXT PRIMARY KEY,
    content_type TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
]

let ready: Promise<unknown> | null = null

export function ensureSchema(db: D1Database) {
  ready ??= db.batch(statements.map((sql) => db.prepare(sql))).catch((err) => {
    ready = null // 失敗したら次のアクセスでやり直す
    throw err
  })
  return ready
}
