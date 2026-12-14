import * as uiLocales from '@nuxt/ui/locale'

/**
 * Nuxt UI 컴포넌트 자체 문구(닫기, 검색 등)의 언어: 현재 i18n 언어에 맞춤
 * - <UApp :locale="useUiLocale().value"> (app.vue, error.vue)
 * - Nuxt UI 가 제공하는 언어 코드(ko, en, ja ...)와 i18n locale code 가 같으면 자동으로 맞음, 없으면 ko
 */
export function useUiLocale() {
  const { locale } = useI18n()
  return computed(() => (uiLocales as Record<string, typeof uiLocales.ko>)[locale.value] ?? uiLocales.ko)
}
