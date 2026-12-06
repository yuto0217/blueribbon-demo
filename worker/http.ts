/** API の応答と、よそのサイトからの送信を防ぐための確認 */

export function json(data: unknown, status = 200, headers: HeadersInit = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

/** 書き込み系の API は、同じサイトの画面から送られたものだけを受け付ける */
export function sameOrigin(request: Request) {
  const origin = request.headers.get('Origin')
  return origin !== null && origin === new URL(request.url).origin
}
