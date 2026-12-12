/** 로그인 후 돌아갈 경로: 같은 사이트 내부 경로('/...')만 허용, 아니면 fallback */
export function safeRedirect(value: unknown, fallback: string) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback
}
