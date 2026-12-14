import type { PagePanels } from '../composables/useAppPanels'

// app.vue 의 화면 골격 / layout 패널 제어용 page meta
declare module '#app' {
  interface PageMeta {
    /** false 면 header 숨김 (예: /login) */
    header?: boolean
    /** false 면 footer 숨김 */
    footer?: boolean
    /**
     * layout: false 로 두고 페이지 안에서 <NuxtLayout name="..."> 으로 layout 을 그릴 때 그 layout 이름
     * - header / footer 는 app.vue 에 있어 route meta 로 layout 을 판단 → 이 값으로 패널 컨트롤러를 표시
     * 예) definePageMeta({ layout: false, pageLayout: 'workspace' })
     */
    pageLayout?: string
    /** 페이지별 패널 설정: 끄기(false), 열림 상태(open), 내용(component) */
    panels?: PagePanels
  }
}

export {}
