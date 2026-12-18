// PWA manifest: app.config 의 site 값 (name, description, themeColor) + site.manifest
export default defineEventHandler((event) => {
  const { site } = useAppConfig()
  const manifest = site.manifest ?? {}
  // manifest 는 언어별로 나뉘지 않으므로 기본 언어 (nuxt.config i18n.defaultLocale)
  const lang = (useRuntimeConfig().public.i18n as { defaultLocale?: string } | undefined)?.defaultLocale ?? 'ko'
  const startUrl = manifest.startUrl ?? '/'

  // 표준 이름(snake_case)으로, 값이 없는 항목은 뺌
  const body = Object.fromEntries(Object.entries({
    id: startUrl,
    name: site.name,
    short_name: manifest.shortName || site.name,
    description: site.description,
    lang,
    start_url: startUrl,
    scope: manifest.scope,
    display: manifest.display ?? 'standalone',
    orientation: manifest.orientation,
    theme_color: site.themeColor,
    background_color: manifest.backgroundColor,
    icons: manifest.icons,
    // 휴대폰 "공유" 목록에 나타나게 (설정한 앱만)
    share_target: manifest.shareTarget
  }).filter(([, value]) => value !== undefined && value !== null && value !== ''))

  setResponseHeader(event, 'content-type', 'application/manifest+json')
  // 설정을 바꾸면 1시간 안에 반영
  setResponseHeader(event, 'cache-control', 'public, max-age=3600')
  return body
})
