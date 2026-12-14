/**
 * 오류 객체에서 사용자에게 보여줄 문구를 꺼냄 (없으면 fallback)
 * - 문자열이면 그대로
 * - $fetch / $api 오류(FetchError): 서버가 보낸 data.statusMessage → data.message → statusMessage
 * - 그 외 Error: message
 *   toErrorMessage(err, t('doc.loadFailed'))
 */
export function toErrorMessage(err: unknown, fallback?: string): string | undefined {
  if (typeof err === 'string') return err || fallback
  if (err && typeof err === 'object') {
    const e = err as { data?: { statusMessage?: unknown, message?: unknown }, statusMessage?: unknown, message?: unknown }
    for (const value of [e.data?.statusMessage, e.data?.message, e.statusMessage, e.message]) {
      if (typeof value === 'string' && value) return value
    }
  }
  return fallback
}
