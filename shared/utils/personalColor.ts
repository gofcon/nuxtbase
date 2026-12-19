// 개인 색 (사용자마다 하나, HEX #rrggbb): 사용자 배지 · 지도 표시 등 앱이 원하는 곳에 씀
// - 저장: user.color (better-auth user 추가 필드), 화면은 세션의 user.color
// - app / server 양쪽에서 자동 import (shared/utils)

/** 개인 색을 고르지 않은 사용자의 기본 색 (app.config 의 personalColor.default 가 우선) */
export const DEFAULT_PERSONAL_COLOR = '#4f46e5'

const HEX_RE = /^#[0-9a-f]{6}$/i

/** #rrggbb 형식인지 */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_RE.test(value.trim())
}

/**
 * 개인 색 결정: 후보를 앞에서부터 보고 처음 나오는 HEX (소문자), 없으면 fallback
 *   resolvePersonalColor([user.color, legacyColor], appConfig.personalColor.default)
 */
export function resolvePersonalColor(candidates: (string | null | undefined)[], fallback = DEFAULT_PERSONAL_COLOR): string {
  for (const value of candidates) {
    if (isHexColor(value)) return value.trim().toLowerCase()
  }
  return fallback
}
