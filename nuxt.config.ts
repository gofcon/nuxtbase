// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

// layer 기준 경로. '~' 는 이 layer 를 extends 한 앱 폴더를 가리키므로 layer 파일은 절대 경로로 지정
const layerPath = (path: string) => fileURLToPath(new URL(path, import.meta.url))

export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@nuxt/image'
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
