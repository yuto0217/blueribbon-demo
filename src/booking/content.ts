/**
 * 宿の方が管理画面で更新する情報（宿泊プラン・お知らせ）の形。画面と Worker の両方から使う。
 * 文章は4言語ぶん持てる。日本語だけ必須で、ほかの言語が空欄なら日本語を表示する。
 */
// Worker からも読むため、拡張子まで書く
import type { RoomType } from './rules.ts'

export const contentLangs = ['ja', 'en', 'zh', 'ko'] as const
export type ContentLang = (typeof contentLangs)[number]

/** 言語ごとの文章（ja 以外は空でもよい） */
export type Localized = { ja: string } & Partial<Record<Exclude<ContentLang, 'ja'>, string>>

/** その言語の文章。空欄なら日本語 */
export function pick(text: Localized, lang: string): string {
  const value = (text as Record<string, string | undefined>)[lang]
  return value && value.trim() ? value : text.ja
}

export interface Plan {
  id: string
  room: RoomType
  /** 大人1名1泊あたりの料金（税込） */
  price: number
  name: Localized
  desc: Localized
  sortOrder: number
  active: boolean
}

export interface News {
  id: number
  /** 表示する日付（YYYY-MM-DD） */
  date: string
  title: Localized
  body: Localized
  /** 写真の URL（なければ null） */
  image: string | null
  published: boolean
}

/** 入力の上限 */
export const contentLimits = {
  planName: 60,
  planDesc: 200,
  maxPrice: 1_000_000,
  newsTitle: 100,
  newsBody: 4000,
  /** 写真のファイルの大きさ（バイト）。D1 に保存するので、1件の上限（2MB）より小さくする */
  image: 1.5 * 1024 * 1024,
}
