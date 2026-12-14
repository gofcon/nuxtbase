import type { NavigationMenuItem } from '@nuxt/ui'
import { menus } from '#nuxtbase/menus'
import type { MenuName } from '#nuxtbase/menus'

/** 메뉴 데이터: 항목 배열, 또는 그룹(배열의 배열 → 그룹 사이 구분선) */
export type MenuData = NavigationMenuItem[] | NavigationMenuItem[][]

/**
 * 메뉴 데이터(JSON)를 이름으로 가져옴: useMenu('header'), useMenu('sidebar')
 *
 * - 파일은 빌드 시 앱에 포함됨 (modules/menus.ts) → 요청 없이 SSR/클라이언트 모두 즉시 사용
 * - 기본 파일: layer 의 app/data/menus/<name>.json
 * - 앱에서 바꾸는 방법
 *   1) 앱의 app/data/menus/<name>.json 에 같은 이름으로 두면 그 파일이 우선
 *   2) 앱의 nuxt.config 에서 경로만 지정: menus: { sidebar: './app/data/my-sidebar.json' }
 * - 새 이름의 파일을 추가하면 useMenu('<새 이름>') 으로 바로 사용 가능
 * - label / description 에 번역 키("menu.home")를 적으면 현재 언어로 번역 (키가 아니면 그대로 표시)
 */
export function useMenu(name: MenuName): Readonly<Ref<MenuData>> {
  const data = menus[name]
  if (!data && import.meta.dev) {
    console.warn(`[useMenu] '${name}' 메뉴 파일이 없습니다 (app/data/menus/${name}.json).`)
  }
  const { t, te, locale, fallbackLocale } = useI18n()
  // label / description 이 번역 키면 번역, 아니면 그대로 (키가 아닌 일반 문자열 메뉴도 동작)
  // - 현재 언어에 없으면 t() 가 대체 언어(기본 언어, i18n/i18n.config.ts)의 번역을 돌려줌
  const translate = (value: unknown) => {
    if (typeof value !== 'string') return value
    const fallback = fallbackLocale.value
    const isKey = te(value) || (typeof fallback === 'string' && te(value, fallback))
    return isKey ? t(value) : value
  }
  const translateItems = (items: MenuData): MenuData => (items as unknown[]).map((item) => {
    if (Array.isArray(item)) return translateItems(item as MenuData)
    const menuItem = item as NavigationMenuItem
    return {
      ...menuItem,
      label: translate(menuItem.label),
      description: translate(menuItem.description),
      ...(menuItem.children ? { children: translateItems(menuItem.children) } : {})
    }
  }) as MenuData
  // 언어가 바뀌면 다시 번역
  return computed(() => {
    void locale.value
    return translateItems(data ?? [])
  })
}
