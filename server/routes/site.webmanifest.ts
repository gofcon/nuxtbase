// PWA manifest: 이름/색은 app.config 의 site 값 사용
export default defineEventHandler((event) => {
  const { site } = useAppConfig()
  // manifest 는 언어별로 나뉘지 않으므로 기본 언어 (nuxt.config i18n.defaultLocale)
  const lang = (useRuntimeConfig().public.i18n as { defaultLocale?: string } | undefined)?.defaultLocale ?? 'ko'
  setResponseHeader(event, 'content-type', 'application/manifest+json')
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    lang,
    start_url: '/',
    display: 'standalone',
    theme_color: site.themeColor,
    background_color: '#ffffff',
    icons: [
      { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
    ]
  }
})
