import type { Locale } from 'vue-i18n'

/**
 * vue-i18n 설정 (layer 와 앱의 i18n/i18n.config.ts 가 합쳐짐)
 * - fallbackLocale: 현재 언어에 없는 키는 기본 언어(nuxt.config 의 i18n.defaultLocale) 값으로
 *   → 앱이 defaultLocale 을 바꾸면 대체 언어도 따라감
 * - fallbackWarn: 대체 번역은 의도한 동작이라 경고 끔 (키가 어느 언어에도 없으면 missing 경고는 그대로)
 */
export default defineI18nConfig(() => {
  // 앱이 locales 를 늘리면 언어 코드 타입도 늘어나므로 Locale(현재 앱의 언어 코드) 로 맞춤
  const { defaultLocale } = (useRuntimeConfig().public.i18n ?? {}) as { defaultLocale?: Locale }

  return {
    fallbackLocale: defaultLocale || ('ko' as Locale),
    fallbackWarn: false
  }
})
