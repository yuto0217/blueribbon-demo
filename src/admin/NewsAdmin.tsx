import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { formatDate } from '../booking/client'
import { contentLimits, type Localized, type News } from '../booking/content'
import { todayJst } from '../booking/rules'
import { LocalizedField } from './LocalizedField'
import { api, buttonPrimary, buttonSecondary, errorMessage, inputClass, uploadImage } from './shared'

/** 管理画面「お知らせ」：一覧・新規作成・編集・削除（写真つき） */

interface Draft {
  id: number | null
  date: string
  title: Localized
  body: Localized
  imageKey: string | null
  imageUrl: string | null
  published: boolean
}

const newDraft = (): Draft => ({
  id: null,
  date: todayJst(),
  title: { ja: '' },
  body: { ja: '' },
  imageKey: null,
  imageUrl: null,
  published: true,
})

/** "/api/images/news/xxx.webp" → "news/xxx.webp" */
const keyFromUrl = (url: string | null) => (url ? url.replace(/^\/api\/images\//, '') : null)

export function NewsAdmin({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [items, setItems] = useState<News[] | null>(null)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    const { status, data } = await api<{ news: News[] }>('news')
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('お知らせを読み込めませんでした。')
    setItems(data.news)
  }, [onUnauthorized])

  useEffect(() => {
    void load()
  }, [load])

  const edit = (item: News) =>
    setDraft({
      id: item.id,
      date: item.date,
      title: item.title,
      body: item.body,
      imageKey: keyFromUrl(item.image),
      imageUrl: item.image,
      published: item.published,
    })

  async function remove(item: News) {
    if (!window.confirm(`「${item.title.ja}」を削除します。写真も消えます。よろしいですか？`)) return
    const { status, data } = await api(`news/${item.id}/delete`, { method: 'POST' })
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError('削除できませんでした。')
    setMessage('お知らせを削除しました。')
    await load()
  }

  if (draft) {
    return (
      <NewsEditor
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
          <h1 className="font-serif text-xl">お知らせ</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            公開中のお知らせは、トップページ（新しい3件）とお知らせのページに表示されます。
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setMessage('')
            setDraft(newDraft())
          }}
          className={buttonPrimary}
        >
          ＋ 新しいお知らせを書く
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

      {items && items.length === 0 && <p className="mt-6 text-sm text-muted-foreground">お知らせはまだありません。</p>}
      <ul className="mt-6 divide-y border-y">
        {items?.map((item) => (
          <li key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center">
            {item.image ? (
              <img src={item.image} alt="" className="h-20 w-28 shrink-0 rounded-sm object-cover" />
            ) : (
              <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-sm bg-secondary text-[10px] text-muted-foreground">
                写真なし
              </div>
            )}
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                {formatDate(item.date, 'ja', true)}
                {item.published ? (
                  item.date > todayJst() ? (
                    <span className="rounded-sm bg-accent/15 px-1.5 py-0.5 text-[10px] text-foreground">
                      公開予定（日付になったら表示）
                    </span>
                  ) : (
                    <span className="rounded-sm bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary">公開中</span>
                  )
                ) : (
                  <span className="rounded-sm bg-secondary px-1.5 py-0.5 text-[10px]">下書き</span>
                )}
              </p>
              <p className="mt-1 truncate font-bold">{item.title.ja}</p>
              <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{item.body.ja}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => edit(item)} className={buttonSecondary}>
                編集
              </button>
              <button
                type="button"
                onClick={() => void remove(item)}
                className="inline-flex h-11 items-center rounded-sm border border-danger/40 px-4 text-sm text-danger hover:bg-danger/5"
              >
                削除
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function NewsEditor({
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
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  async function pickImage(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const { key, url } = await uploadImage(file)
      setDraft((d) => ({ ...d, imageKey: key, imageUrl: url }))
    } catch (err) {
      setError(errorMessage(err instanceof Error ? err.message : undefined))
    } finally {
      setUploading(false)
    }
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setError('')
    const body = JSON.stringify({
      date: draft.date,
      title: draft.title,
      body: draft.body,
      imageKey: draft.imageKey,
      published: draft.published,
    })
    const { status, data } = await api(draft.id === null ? 'news' : `news/${draft.id}`, { method: 'POST', body })
    setSaving(false)
    if (status === 401) return onUnauthorized()
    if (!data.ok) return setError(errorMessage(data.error))
    onSaved(draft.published ? 'お知らせを保存しました。サイトに表示されます。' : '下書きとして保存しました。')
  }

  return (
    <form onSubmit={save} className="space-y-6 rounded-sm bg-card p-4 shadow-sm md:p-6">
      <h1 className="font-serif text-xl">{draft.id === null ? '新しいお知らせ' : 'お知らせの編集'}</h1>

      <div>
        <label htmlFor="news-date" className="block text-sm font-bold">
          日付
        </label>
        <input
          id="news-date"
          type="date"
          required
          value={draft.date}
          onChange={(e) => setDraft({ ...draft, date: e.target.value })}
          className={`${inputClass} sm:w-56`}
        />
        <p className="mt-1 text-xs text-muted-foreground">先の日付にすると、その日になってからサイトに表示されます。</p>
      </div>

      <LocalizedField
        label="タイトル"
        required
        maxLength={contentLimits.newsTitle}
        value={draft.title}
        onChange={(title) => setDraft({ ...draft, title })}
      />
      <LocalizedField
        label="本文"
        required
        multiline
        maxLength={contentLimits.newsBody}
        value={draft.body}
        onChange={(body) => setDraft({ ...draft, body })}
      />

      <div>
        <p className="text-sm font-bold">写真（1枚・任意）</p>
        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-start">
          {draft.imageUrl ? (
            <img
              src={draft.imageUrl}
              alt="選んだ写真"
              className="aspect-[4/3] w-full rounded-sm object-cover sm:w-64"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center rounded-sm border border-dashed text-sm text-muted-foreground sm:w-64">
              写真はまだありません
            </div>
          )}
          <div className="flex flex-col gap-2">
            <label className={`${buttonSecondary} cursor-pointer ${uploading ? 'pointer-events-none opacity-50' : ''}`}>
              {uploading ? '写真を送っています…' : draft.imageUrl ? '写真を変える' : '写真を選ぶ'}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                disabled={uploading}
                onChange={(e) => {
                  void pickImage(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </label>
            {draft.imageUrl && (
              <button
                type="button"
                onClick={() => setDraft({ ...draft, imageKey: null, imageUrl: null })}
                className="min-h-11 text-left text-sm text-danger underline underline-offset-2"
              >
                写真を外す
              </button>
            )}
            <p className="text-xs leading-relaxed text-muted-foreground">
              スマホで撮った写真をそのまま選べます。
              <br />
              自動で小さくしてから送ります。
            </p>
          </div>
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-bold">公開</legend>
        <div className="mt-2 flex flex-col gap-2 text-sm sm:flex-row">
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 has-checked:border-primary has-checked:bg-primary/5">
            <input
              type="radio"
              name="published"
              checked={draft.published}
              onChange={() => setDraft({ ...draft, published: true })}
              className="size-5 shrink-0 accent-primary"
            />
            公開する（サイトに表示）
          </label>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-sm border px-3 py-2 has-checked:border-primary has-checked:bg-primary/5">
            <input
              type="radio"
              name="published"
              checked={!draft.published}
              onChange={() => setDraft({ ...draft, published: false })}
              className="size-5 shrink-0 accent-primary"
            />
            下書き（サイトには出さない）
          </label>
        </div>
      </fieldset>

      {error && (
        <p role="alert" className="rounded-sm border border-danger/40 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancel} className={buttonSecondary}>
          やめる
        </button>
        <button type="submit" disabled={saving || uploading} className={buttonPrimary}>
          {saving ? '保存中…' : '保存する'}
        </button>
      </div>
    </form>
  )
}
