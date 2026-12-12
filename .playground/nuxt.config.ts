// layer 개발·데모용 앱 (앱에는 포함되지 않음)
// - 실행: 저장소 루트에서 pnpm dev (= nuxt dev .playground --dotenv ../.env)
// - 데모 페이지: app/pages, 데모 메뉴: app/data/menus (layer 의 빈 기본 메뉴를 덮어씀)
export default defineNuxtConfig({
  extends: ['..'],

  // lint 는 layer 개발에만 필요 → 앱에 @nuxt/eslint 를 강요하지 않도록 여기서만 등록
  modules: ['@nuxt/eslint'],

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2026-06-30',

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
