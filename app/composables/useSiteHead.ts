/**
 * 기본 head / SEO: app.config 의 site 값 사용 (앱에서 app.config 로 덮어씀)
 * - layer 의 app.vue 에서 호출. 앱이 app.vue 를 덮어쓰면 그 app.vue 에서도 호출
 */
export function useSiteHead() {
  const { site } = useAppConfig()
  const url = useRequestURL()
  // html lang, og:locale 은 현재 언어 (i18n 의 locales[].language, 예: ko-KR)
  // - 앱이 locales 를 file 만 적어 다시 정의하면 language 가 빈 값으로 합쳐짐 → 그때는 code (ko, en)
  const { localeProperties } = useI18n()
  const lang = computed(() => localeProperties.value.language || localeProperties.value.code)

  useHead({
    htmlAttrs: { lang: () => lang.value },
    // 페이지 제목이 있으면 '<제목> | <사이트명>', 없으면 사이트명
    titleTemplate: title => title && title !== site.name ? `${title} | ${site.name}` : site.name,
    meta: [
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { name: 'theme-color', content: site.themeColor }
    ],
    link: [
      { rel: 'icon', href: '/favicon.ico', sizes: '48x48' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      { rel: 'icon', href: '/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { rel: 'icon', href: '/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
      { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      { rel: 'manifest', href: '/site.webmanifest' }
    ]
  })

  useSeoMeta({
    description: site.description,
    ogSiteName: site.name,
    ogTitle: site.name,
    ogDescription: site.description,
    ogType: 'website',
    ogLocale: () => lang.value.replace('-', '_'),
    // og:image 는 절대 주소여야 함
    ogImage: new URL(site.ogImage, url.origin).href,
    twitterCard: 'summary'
  })
}
