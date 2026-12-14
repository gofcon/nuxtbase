import type { BadgeProps } from '@nuxt/ui'

/** GBadge 의 값 하나에 대한 모양 */
export interface GBadgeItem {
  /** 표시 글자 (번역 키 가능). 없으면 값 그대로 */
  label?: string
  color?: BadgeProps['color']
  variant?: BadgeProps['variant']
  icon?: string
  /** 마우스를 올리면 나오는 설명 (번역 키 가능) */
  title?: string
}

/** 값 → 배지 모양 대응표 */
export type GBadgeMap = Record<string, GBadgeItem>

/**
 * GBadge 대응표 정의 (타입 확인 + 자동완성용, 값은 그대로 돌려줌)
 *   export const roleBadges = defineBadgeMap({
 *     owner: { label: 'role.owner', color: 'warning', icon: 'i-lucide-crown' },
 *     admin: { label: 'role.admin', color: 'info' },
 *     member: { label: 'role.member' }
 *   })
 *   <GBadge :value="member.role" :map="roleBadges" />
 */
export function defineBadgeMap<T extends GBadgeMap>(map: T): T {
  return map
}
