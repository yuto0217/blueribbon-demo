import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { formatYen } from '../booking/client'
import { contentLimits, type Plan } from '../booking/content'
import { defaultRoomType, roomLabels, roomTypes, type RoomType } from '../booking/rules'
import { LocalizedField } from './LocalizedField'
import { api, buttonPrimary, buttonSecondary, errorMessage, inputClass } from './shared'

/** 管理画面「プラン・料金」：プランの追加・編集・表示／非表示（削除はしない） */

const roomLabel = roomLabels

type Draft = Omit<Plan, 'id'> & { id: string | null }

export function PlansAdmin({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [plans, setPlans] = useState<Plan[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { status, data } = await api<{ plans: Plan[] }>('plans')
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('プランを読み込めませんでした。')
    setPlans(data.plans)
  }, [onUnauthorized])

  useEffect(() => {
    void load()
  }, [load])

  const addNew = () => {
    const last = plans?.reduce((max, p) => Math.max(max, p.sortOrder), 0) ?? 0
    setMessage('')
    setDraft({
      id: null,
      room: defaultRoomType,
      price: 20000,
      name: { ja: '' },
      desc: { ja: '' },
      sortOrder: last + 10,
      active: true,
    })
  }

  if (draft) {
    return (
      <PlanEditor
        draft={draft}
        onCancel={() => setDraft(null)}
        onSaved={async (text) => {
          setDraft(null)
          setMessage(text)
          await load()
        }}
        onUnauthorized={onUnauthorized}
      />
    )
  }

  return (
    <section className="rounded-sm bg-card p-4 shadow-sm md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-xl">プラン・料金</h1>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            変えた内容は、トップページの「宿泊プラン」「お部屋」の料金と、予約ページにすぐ反映されます。
            <br />
            すでに入っている予約の金額は変わりません（予約したときの料金のままです）。
          </p>
        </div>
        <button type="button" onClick={addNew} className={buttonPrimary}>
          ＋ プランを追加する
        </button>
      </div>

      {message && (
        <p role="status" className="mt-4 rounded-sm bg-primary/10 px-4 py-3 text-sm text-primary">
          {message}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-sm border border-danger/40 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <ul className="mt-6 divide-y border-y">
        {plans?.map((plan) => (
          <li
            key={plan.id}
            className={`flex flex-col gap-3 py-4 sm:flex-row sm:items-center ${plan.active ? '' : 'opacity-60'}`}
          >
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{plan.name.ja}</span>
                {!plan.active && <span className="rounded-sm bg-secondary px-1.5 py-0.5 text-[10px]">非表示</span>}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {roomLabel[plan.room]}／1名1泊 {formatYen(plan.price, 'ja')}
              </p>
              {plan.desc.ja && <p className="mt-1 text-sm text-muted-foreground">{plan.desc.ja}</p>}
            </div>
            <button type="button" onClick={() => setDraft({ ...plan })} className={buttonSecondary}>
              編集
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function PlanEditor({
  draft: initial,
  onCancel,
  onSaved,
  onUnauthorized,
}: {
  draft: Draft
  onCancel: () => void
  onSaved: (message: string) => void
  onUnauthorized: () => void
}) {
  const [draft, setDraft] = useState(initial)
  const [price, setPrice] = useState(String(initial.price))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function save(e: FormEvent) {
    e.preventDefault()
    // 「18,000」「１８０００」のような入力も受け付ける
    const normalized = Number(
      price.replace(/[,，円\s]/g, '').replace(/[０-９]/g, (d) => String(d.charCodeAt(0) - 0xff10)),
    )
    if (!Number.isInteger(normalized) || normalized < 0) return setError(errorMessage('invalid_price'))
    setSaving(true)
    setError('')
    const body = JSON.stringify({ ...draft, price: normalized })
    const { status, data } = await api(draft.id === null ? 'plans' : `plans/${draft.id}`, { method: 'POST', body })
    setSaving(false)
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError(errorMessage(data.error))
    onSaved(
      draft.active
        ? 'プランを保存しました。サイトに反映されます。'
        : 'プランを保存しました（非表示のため、サイトには出ません）。',
    )
  }

  return (
    <form onSubmit={save} className="space-y-6 rounded-sm bg-card p-4 shadow-sm md:p-6">
      <h1 className="font-serif text-xl">{draft.id === null ? '新しいプラン' : 'プランの編集'}</h1>

      <LocalizedField
        label="プラン名"
        required
        maxLength={contentLimits.planName}
        value={draft.name}
        onChange={(name) => setDraft({ ...draft, name })}
      />
      <LocalizedField
        label="ひとこと説明"
        maxLength={contentLimits.planDesc}
        value={draft.desc}
        onChange={(desc) => setDraft({ ...draft, desc })}
      />

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="plan-price" className="text-sm font-bold">
            料金（大人1名1泊・税込）
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id="plan-price"
              inputMode="numeric"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className={`${inputClass} mt-0`}
            />
            <span className="shrink-0 text-sm">円</span>
          </div>
        </div>
        <div>
          <label htmlFor="plan-room" className="text-sm font-bold">
            部屋の種類
          </label>
          <select
            id="plan-room"
            value={draft.room}
            onChange={(e) => setDraft({ ...draft, room: e.target.value as RoomType })}
            className={inputClass}
          >
            {(Object.keys(roomTypes) as RoomType[]).map((room) => (
              <option key={room} value={room}>
                {roomLabel[room]}（{roomTypes[room].inventory}室・{roomTypes[room].minGuests}〜
                {roomTypes[room].maxGuests}名）
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="plan-order" className="text-sm font-bold">
            並び順
          </label>
          <input
            id="plan-order"
            type="number"
            step={1}
            value={draft.sortOrder}
            onChange={(e) => setDraft({ ...draft, sortOrder: Math.trunc(Number(e.target.value)) })}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-muted-foreground">小さい数字ほど前に表示されます。</p>
        </div>
        <fieldset>
          <legend className="text-sm font-bold">サイトへの表示</legend>
          <div className="mt-2 space-y-2 text-sm">
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 has-checked:border-primary has-checked:bg-primary/5">
              <input
                type="radio"
                name="active"
                checked={draft.active}
                onChange={() => setDraft({ ...draft, active: true })}
                className="size-5 shrink-0 accent-primary"
              />
              表示する（予約できる）
            </label>
            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 has-checked:border-primary has-checked:bg-primary/5">
              <input
                type="radio"
                name="active"
                checked={!draft.active}
                onChange={() => setDraft({ ...draft, active: false })}
                className="size-5 shrink-0 accent-primary"
              />
              非表示（サイトに出さず、予約もできない）
            </label>
          </div>
        </fieldset>
      </div>

      {error && (
        <p role="alert" className="rounded-sm border border-danger/40 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={buttonSecondary}>
          やめる
        </button>
        <button type="submit" disabled={saving} className={buttonPrimary}>
          {saving ? '保存中…' : '保存する'}
        </button>
      </div>
    </form>
  )
}
