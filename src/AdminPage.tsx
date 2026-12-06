import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { NewsAdmin } from './admin/NewsAdmin'
import { PlansAdmin } from './admin/PlansAdmin'
import { api } from './admin/shared'
import { addMonths, formatDate, formatMonth, formatYen, monthDays, weekdayLabels } from './booking/client'
import type { Plan } from './booking/content'
import { nightsOf, roomLabels, roomTypes, todayJst, type RoomType } from './booking/rules'
import { Icon } from './components/ui'
import { ja } from './i18n/ja'

/**
 * 宿の方が使う管理画面（/admin・日本語のみ）。パスワードでログインして使う。
 *   - 予約：予約の確認・キャンセルと、休館日（予約を受け付けない日）の設定
 *   - お知らせ：写真つきのお知らせの作成・編集・削除（src/admin/NewsAdmin.tsx）
 *   - プラン・料金：宿泊プランと料金の変更（src/admin/PlansAdmin.tsx）
 */

type Tab = 'bookings' | 'news' | 'plans'
const tabs: { id: Tab; label: string }[] = [
  { id: 'bookings', label: '予約' },
  { id: 'news', label: 'お知らせ' },
  { id: 'plans', label: 'プラン・料金' },
]

interface AdminBooking {
  code: string
  status: 'confirmed' | 'cancelled'
  plan_id: string
  room_type: RoomType
  check_in: string
  check_out: string
  guests: number
  total_price: number
  name: string
  email: string
  phone: string
  arrival: string
  message: string
  lang: string
  created_at: string
  cancelled_at: string | null
}

const roomLabel: Record<RoomType, string> = roomLabels
const roomShort: Record<RoomType, string> = roomLabels
const roomInitial = Object.fromEntries(Object.entries(roomLabels).map(([k, v]) => [k, v.slice(0, 1)])) as Record<RoomType, string>
const langLabel: Record<string, string> = { ja: '日本語', en: '英語' }

export function AdminPage() {
  const [state, setState] = useState<'checking' | 'login' | 'in' | 'not_configured'>('checking')
  const [tab, setTab] = useState<Tab>('bookings')
  const unauthorized = useCallback(() => setState('login'), [])

  useEffect(() => {
    document.documentElement.lang = 'ja'
    void api('session').then(({ status, data }) => {
      if (data.ok) setState('in')
      else setState(status === 503 ? 'not_configured' : 'login')
    })
  }, [])

  return (
    <div className="min-h-svh bg-secondary">
      <title>{`管理画面｜${ja.innName}`}</title>
      <meta name="robots" content="noindex, nofollow" />
      <header className="border-b bg-ink text-ink-foreground">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5">
          <p className="font-serif tracking-[0.15em]">{ja.innName} 管理画面</p>
          {state === 'in' && (
            <button
              type="button"
              onClick={() => void api('logout', { method: 'POST' }).then(() => setState('login'))}
              className="inline-flex h-10 items-center rounded-sm border border-ink-foreground/40 px-4 text-sm hover:bg-ink-foreground/10"
            >
              ログアウト
            </button>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-8">
        {state === 'checking' && <p className="text-sm text-muted-foreground">読み込み中…</p>}
        {state === 'not_configured' && (
          <p role="alert" className="rounded-sm border bg-card p-5 text-sm leading-relaxed">
            管理画面のパスワードが設定されていません。Cloudflare のダッシュボードで、Workers
            の「blueribbon-demo」→「設定」→「変数とシークレット」に
            <code className="mx-1 rounded bg-secondary px-1">ADMIN_PASSWORD</code>
            を追加してください。
          </p>
        )}
        {state === 'login' && <Login onSuccess={() => setState('in')} />}
        {state === 'in' && (
          <>
            <nav aria-label="管理画面のメニュー" className="mb-6 flex gap-1 overflow-x-auto border-b">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-current={tab === t.id ? 'page' : undefined}
                  onClick={() => setTab(t.id)}
                  className={`-mb-px shrink-0 border-b-2 px-4 py-3 text-sm transition ${
                    tab === t.id
                      ? 'border-primary font-bold text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </nav>
            {tab === 'bookings' && <Dashboard onUnauthorized={unauthorized} />}
            {tab === 'news' && <NewsAdmin onUnauthorized={unauthorized} />}
            {tab === 'plans' && <PlansAdmin onUnauthorized={unauthorized} />}
          </>
        )}
      </main>
    </div>
  )
}

function Login({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setError('')
    const { data } = await api('login', { method: 'POST', body: JSON.stringify({ password }) })
    setSending(false)
    if (data.ok) onSuccess()
    else setError(data.error === 'wrong_password' ? 'パスワードが違います。' : 'ログインできませんでした。')
  }

  return (
    <form onSubmit={submit} className="mx-auto mt-10 max-w-sm rounded-sm bg-card p-6 shadow-sm">
      <h1 className="font-serif text-xl">ログイン</h1>
      <label htmlFor="password" className="mt-6 block text-sm font-bold">
        パスワード
      </label>
      <input
        id="password"
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="mt-2 w-full rounded-sm border px-3 py-3 text-base outline-none focus:border-primary"
      />
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={sending}
        className="mt-6 h-12 w-full rounded-sm bg-primary text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-50"
      >
        {sending ? 'ログイン中…' : 'ログイン'}
      </button>
    </form>
  )
}

function Dashboard({ onUnauthorized }: { onUnauthorized: () => void }) {
  const today = todayJst()
  const [month, setMonth] = useState(today.slice(0, 7))
  const [bookings, setBookings] = useState<AdminBooking[]>([])
  const [closed, setClosed] = useState<string[]>([])
  const [selected, setSelected] = useState(today)
  const [error, setError] = useState('')
  const weekdays = useMemo(() => weekdayLabels('ja'), [])

  const load = useCallback(async () => {
    const { days } = monthDays(month)
    const { status, data } = await api<{ bookings: AdminBooking[]; closed: string[] }>(
      `bookings?from=${days[0]}&to=${days[days.length - 1]}`,
    )
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('予約を読み込めませんでした。')
    setError('')
    setBookings(data.bookings)
    setClosed(data.closed)
  }, [month, onUnauthorized])

  useEffect(() => {
    void load()
  }, [load])

  // 予約の一覧にプラン名を出すため（非表示にしたプランも含む）
  const [planNames, setPlanNames] = useState<Record<string, string>>({})
  useEffect(() => {
    void api<{ plans: Plan[] }>('plans').then(({ data }) => {
      if (data.ok) setPlanNames(Object.fromEntries(data.plans.map((p) => [p.id, p.name.ja])))
    })
  }, [])

  const confirmed = bookings.filter((b) => b.status === 'confirmed')

  /** その夜に使われている部屋数 */
  const usedOn = (date: string, room: RoomType) =>
    confirmed.filter((b) => b.room_type === room && nightsOf(b.check_in, b.check_out).includes(date)).length

  async function toggleClosed(date: string) {
    const isClosed = closed.includes(date)
    const { status, data } = await api('closed', { method: 'POST', body: JSON.stringify({ date, closed: !isClosed }) })
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('休館日を変更できませんでした。')
    await load()
  }

  async function cancel(b: AdminBooking) {
    if (!window.confirm(`${b.name} 様（${b.code}）の予約をキャンセルにします。よろしいですか？`)) return
    const { status, data } = await api(`bookings/${b.code}/cancel`, { method: 'POST' })
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('キャンセルできませんでした。')
    await load()
  }

  const { lead, days } = monthDays(month)
  const staying = bookings.filter(
    (b) => nightsOf(b.check_in, b.check_out).includes(selected) || b.check_out === selected,
  )
  const monthList = [...bookings].sort((a, b) => a.check_in.localeCompare(b.check_in))

  return (
    <div className="space-y-8">
      {error && (
        <p role="alert" className="rounded-sm border border-danger/40 bg-card p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <section className="rounded-sm bg-card p-4 shadow-sm md:p-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, -1))}
            aria-label="前の月"
            className="inline-flex size-10 items-center justify-center rounded-sm border hover:bg-secondary"
          >
            <Icon name="arrowRight" className="size-4 rotate-180" />
          </button>
          <h1 className="font-serif text-xl">{formatMonth(month, 'ja')}の予約</h1>
          <button
            type="button"
            onClick={() => setMonth(addMonths(month, 1))}
            aria-label="次の月"
            className="inline-flex size-10 items-center justify-center rounded-sm border hover:bg-secondary"
          >
            <Icon name="arrowRight" className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          各日の数字は「その夜に使われている部屋数／部屋数」です（山＝山側
          和室、露＝露天風呂付き）。日付を押すと、その日の予約が下に出ます。
        </p>
        <div className="mt-4 grid grid-cols-7 gap-1 text-xs">
          {weekdays.map((w) => (
            <span key={w} className="py-1 text-center text-muted-foreground">
              {w}
            </span>
          ))}
          {Array.from({ length: lead }, (_, i) => (
            <span key={`blank-${i}`} />
          ))}
          {days.map((date) => {
            const isClosed = closed.includes(date)
            const isSelected = date === selected
            return (
              <button
                key={date}
                type="button"
                onClick={() => setSelected(date)}
                aria-pressed={isSelected}
                className={`min-h-16 rounded-sm border px-1 py-1 text-left align-top transition sm:p-1 md:min-h-20 md:p-1.5 ${
                  isSelected ? 'border-primary ring-2 ring-primary/30' : 'hover:border-primary/60'
                } ${isClosed ? 'bg-secondary' : 'bg-card'} ${date === today ? 'font-bold' : ''}`}
              >
                <span className="block">{Number(date.slice(8))}</span>
                {isClosed ? (
                  <span className="mt-1 block text-[10px] text-danger">休館日</span>
                ) : (
                  (Object.keys(roomTypes) as RoomType[]).map((room) => {
                    const used = usedOn(date, room)
                    const full = used >= roomTypes[room].inventory
                    return (
                      <span
                        key={room}
                        className={`mt-0.5 block text-[10px] leading-tight whitespace-nowrap ${full ? 'font-bold text-danger' : used > 0 ? 'font-bold text-primary' : 'text-muted-foreground'}`}
                      >
                        {/* スマホはマスが狭いので「山2/6」のように1文字で書く */}
                        <span className="sm:hidden">{roomInitial[room]}</span>
                        <span className="hidden sm:inline">{roomShort[room]} </span>
                        {used}/{roomTypes[room].inventory}
                      </span>
                    )
                  })
                )}
              </button>
            )
          })}
        </div>
      </section>

      <section className="rounded-sm bg-card p-4 shadow-sm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-serif text-lg">{formatDate(selected, 'ja', true)}</h2>
          <button
            type="button"
            onClick={() => void toggleClosed(selected)}
            className="rounded-sm border px-4 py-2 text-sm hover:bg-secondary"
          >
            {closed.includes(selected) ? '休館日を解除する' : 'この日を休館日にする（予約を受け付けない）'}
          </button>
        </div>
        {staying.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">この日に泊まる・出発する予約はありません。</p>
        ) : (
          <BookingList bookings={staying} planNames={planNames} onCancel={cancel} />
        )}
      </section>

      <section className="rounded-sm bg-card p-4 shadow-sm md:p-6">
        <h2 className="font-serif text-lg">
          {formatMonth(month, 'ja')}にかかる予約（{monthList.length}件）
        </h2>
        {monthList.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">予約はありません。</p>
        ) : (
          <BookingList bookings={monthList} planNames={planNames} onCancel={cancel} />
        )}
      </section>
    </div>
  )
}

function BookingList({
  bookings,
  planNames,
  onCancel,
}: {
  bookings: AdminBooking[]
  planNames: Record<string, string>
  onCancel: (b: AdminBooking) => void
}) {
  return (
    <ul className="mt-4 divide-y border-y">
      {bookings.map((b) => (
        <li
          key={b.code}
          className={`grid gap-3 py-4 text-sm md:grid-cols-[1fr_auto] ${b.status === 'cancelled' ? 'opacity-50' : ''}`}
        >
          <div>
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-bold">{b.name} 様</span>
              <span className="text-xs text-muted-foreground">{b.code}</span>
              {b.status === 'cancelled' && (
                <span className="rounded-sm bg-danger/10 px-1.5 py-0.5 text-[10px] text-danger">キャンセル済み</span>
              )}
              {b.lang !== 'ja' && (
                <span className="rounded-sm bg-accent/15 px-1.5 py-0.5 text-[10px]">
                  {langLabel[b.lang] ?? b.lang}のページから
                </span>
              )}
            </p>
            <p className="mt-1">
              {formatDate(b.check_in, 'ja')} 〜 {formatDate(b.check_out, 'ja')}（
              {nightsOf(b.check_in, b.check_out).length}泊）／
              {roomLabel[b.room_type]}／{planNames[b.plan_id] ?? b.plan_id}／{b.guests}名／
              {formatYen(b.total_price, 'ja')}
            </p>
            <p className="mt-1 text-muted-foreground">
              {b.phone}／<span className="break-all">{b.email}</span>
              {b.arrival && `／到着 ${b.arrival}`}
            </p>
            {b.message && <p className="mt-1 whitespace-pre-line text-muted-foreground">ご要望：{b.message}</p>}
          </div>
          {b.status === 'confirmed' && (
            <button
              type="button"
              onClick={() => onCancel(b)}
              className="h-10 self-start rounded-sm border border-danger/40 px-4 text-sm text-danger hover:bg-danger/5"
            >
              キャンセルにする
            </button>
          )}
        </li>
      ))}
    </ul>
  )
}
