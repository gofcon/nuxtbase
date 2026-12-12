// PWA manifest: 이름/색은 app.config 의 site 값 사용
export default defineEventHandler((event) => {
  const { site } = useAppConfig()
  setResponseHeader(event, 'content-type', 'application/manifest+json')
  return {
    name: site.name,
    short_name: site.name,
    description: site.description,
    lang: site.lang,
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
