/** 管理画面で共通に使うもの（API の呼び出し・写真の縮小・ボタンの見た目・エラーの文言） */
import { contentLimits } from '../booking/content'

export async function api<T>(path: string, init?: RequestInit) {
  const res = await fetch(`/api/admin/${path}`, {
    ...init,
    headers: typeof init?.body === 'string' ? { 'Content-Type': 'application/json' } : init?.headers,
  })
  const data = (await res.json().catch(() => ({ ok: false, error: 'server_error' }))) as T & {
    ok: boolean
    error?: string
  }
  return { status: res.status, data }
}

/**
 * スマホで撮った写真を、送る前にブラウザで小さくする（横幅・高さとも最大 1600px、WebP。
 * WebP に変換できないブラウザでは JPEG）。描き直すので、撮影場所などの情報も消える。
 */
export async function resizeImage(file: File, max = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality))
  const webp = await toBlob('image/webp', 0.82)
  if (webp && webp.type === 'image/webp') return webp
  const jpeg = await toBlob('image/jpeg', 0.85)
  if (!jpeg) throw new Error('resize')
  return jpeg
}

export async function uploadImage(file: File) {
  let blob = await resizeImage(file)
  // まだ大きすぎるとき（細かい模様の写真など）は、もう一段小さくする
  if (blob.size > contentLimits.image) blob = await resizeImage(file, 1200)
  if (blob.size > contentLimits.image) throw new Error('too_large')
  const { data } = await api<{ key: string; url: string }>('images', {
    method: 'POST',
    headers: { 'Content-Type': blob.type },
    body: blob,
  })
  if (!data.ok) throw new Error(data.error ?? 'upload')
  return { key: data.key, url: data.url }
}

export const inputClass =
  'mt-1 w-full rounded-sm border bg-card px-3 py-2.5 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20'
export const buttonPrimary =
  'inline-flex h-11 items-center justify-center rounded-sm bg-primary px-5 text-sm font-bold text-primary-foreground hover:brightness-110 disabled:opacity-50'
export const buttonSecondary =
  'inline-flex h-11 items-center justify-center rounded-sm border bg-card px-5 text-sm hover:bg-secondary disabled:opacity-50'

/** 保存に失敗したときの理由を、宿の方に分かる言葉にする */
export function errorMessage(code: string | undefined) {
  const messages: Record<string, string> = {
    invalid_name: 'プラン名（日本語）を入力してください。長すぎる場合は短くしてください。',
    invalid_desc: '説明が長すぎます。短くしてください。',
    invalid_price: '料金は0円以上の整数で入力してください。',
    invalid_room: '部屋の種類を選んでください。',
    invalid_order: '並び順は数字で入力してください。',
    invalid_title: 'タイトル（日本語）を入力してください。長すぎる場合は短くしてください。',
    invalid_body: '本文（日本語）を入力してください。長すぎる場合は短くしてください。',
    invalid_date: '日付を入力してください。',
    too_large: '写真が大きすぎます。別の写真を選んでください。',
    not_image: '写真（JPEG・PNG・WebP）を選んでください。',
  }
  return messages[code ?? ''] ?? '保存できませんでした。時間をおいて、もう一度お試しください。'
}
