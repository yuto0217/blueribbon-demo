/**
 * 宿の方が管理画面で更新する情報（宿泊プラン・お知らせ）を読み込む。
 * 同じページを行き来しても何度も読み込まないよう、読み込んだ結果を覚えておく。
 */
import { useEffect, useState } from 'react'
import type { News, Plan } from './content'

type State<T> = { data: T | null; error: boolean }

const cache = new Map<string, Promise<unknown>>()

function load<T>(url: string, pick: (json: Record<string, unknown>) => T): Promise<T> {
  let promise = cache.get(url) as Promise<T> | undefined
  if (!promise) {
    promise = fetch(url)
      .then((res) => res.json() as Promise<Record<string, unknown>>)
      .then((json) => {
        if (!json.ok) throw new Error(url)
        return pick(json)
      })
      .catch((err: unknown) => {
        cache.delete(url) // 失敗したら次に開いたときにやり直す
        throw err
      })
    cache.set(url, promise)
  }
  return promise
}

function useLoad<T>(url: string, pick: (json: Record<string, unknown>) => T): State<T> {
  const [state, setState] = useState<State<T>>({ data: null, error: false })
  useEffect(() => {
    let alive = true
    load(url, pick).then(
      (data) => alive && setState({ data, error: false }),
      () => alive && setState({ data: null, error: true }),
    )
    return () => {
      alive = false
    }
    // pick は呼び出し側で毎回作られるが、同じ URL なら結果は同じ
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url])
  return state
}

/** 表示中の宿泊プラン（並び順どおり） */
export function usePlans() {
  return useLoad('/api/plans', (json) => json.plans as Plan[])
}

/** 公開中のお知らせ（新しい順） */
export function useNews(limit?: number) {
  return useLoad(limit ? `/api/news?limit=${limit}` : '/api/news', (json) => json.news as News[])
}
