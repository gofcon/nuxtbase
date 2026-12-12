import type { PagePanels } from '../composables/useAppPanels'

// app.vue 의 화면 골격 / layout 패널 제어용 page meta
declare module '#app' {
  interface PageMeta {
    /** false 면 header 숨김 (예: /login) */
    header?: boolean
    /** false 면 footer 숨김 */
    footer?: boolean
    /** 페이지별 패널 설정: 끄기(false), 열림 상태(open), 내용(component) */
    panels?: PagePanels
  }
}

export {}
