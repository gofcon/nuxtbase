// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

// layer 기준 경로. '~' 는 이 layer 를 extends 한 앱 폴더를 가리키므로 layer 파일은 절대 경로로 지정
const layerPath = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineNuxtConfig({
  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxtjs/i18n'
  ],

  devtools: {
    enabled: true
  },

  css: [
    layerPath('./app/assets/css/main.css'),
    // 한글 폰트 Pretendard (npm 패키지, 화면에 쓰인 글자 조각만 내려받음)
    'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
  ],

  ui: {
    theme: {
      // 기본 semantic color + 회사 고유색 gof
      colors: ['primary', 'secondary', 'success', 'info', 'warning', 'error', 'gof']
    },
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  compatibilityDate: '2026-06-30',

  // 다국어: 번역 파일은 i18n/locales/<code>.json (layer 키는 nuxtbase.*)
  // - 앱은 자기 i18n/locales/<code>.json 을 두고 같은 locales 를 적으면 layer 번역과 합쳐짐 (같은 키는 앱이 우선)
  // - URL 은 언어와 상관없이 같음 (no_prefix). 언어는 cookie → 없으면 브라우저 언어 → 없으면 en
  i18n: {
    strategy: 'no_prefix',
    defaultLocale: 'en',
    locales: [
      { code: 'ko', language: 'ko-KR', name: '한국어', file: 'ko.json' },
      { code: 'en', language: 'en-US', name: 'English', file: 'en.json' }
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: 'i18n_locale',
      fallbackLocale: 'en'
    }
  }
})
