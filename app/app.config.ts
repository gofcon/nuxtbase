export default defineAppConfig({
  ui: {
    colors: {
      primary: 'green',
      gof: 'gof',
      neutral: 'zinc'
    }
  },

  // 이 layer 를 사용하는 앱에서 app.config.ts 로 덮어쓰면 됨
  site: {
    name: 'nuxtbase',
    logo: '/images/gof-logo.png',
    // 기본 SEO (페이지에서 useSeoMeta 로 덮어씀). 페이지 제목은 '<페이지 제목> | <name>'
    description: 'GOF Nuxt base layer',
    // 링크 공유 미리보기 이미지 (public 경로)
    ogImage: '/android-chrome-512x512.png',
    // html lang, og:locale
    lang: 'ko',
    // 모바일 브라우저 주소창 색 (gof-500)
    themeColor: '#505f6d'
  },

  header: {
    // header 를 화면 전체 폭으로 (false 면 --ui-container 폭)
    fullWidth: true,
    // 패널 컨트롤러를 숨길 layout (패널이 없는 layout). 앱에서 패널 없는 layout 을 만들면 추가
    noControllerLayouts: ['landing'] as string[],
    // 모바일(lg 미만)에서 메뉴 버튼과 left / right 패널 컨트롤러를 화면 아래 footer 바로 옮김
    // (false 면 header 에 메뉴 버튼과 컨트롤러를 그대로 둠)
    mobileControlsInFooter: true,
    // 모바일 메뉴 drawer 를 열 때 하위 메뉴를 모두 펼친 상태로 (메뉴 데이터의 defaultOpen: false 는 접힘)
    mobileMenuExpanded: true
  },

  // 로그인 (Better Auth + Google)
  // - 로그인이 필요한 페이지: definePageMeta({ auth: true })
  auth: {
    // 로그인 페이지 경로
    loginPath: '/login',
    // 로그인 후 이동할 기본 경로 (로그인 전 페이지가 있으면 그 페이지로)
    home: '/'
  },

  // 메뉴 데이터는 app/data/menus/*.json (useMenu). 경로 변경은 nuxt.config 의 menus 에서

  sidebar: {
    // left 패널 폭이 이 값(px) 미만이면 아이콘만 표시
    iconOnlyBelow: 140,
    // 메뉴 검색 입력 표시
    search: true
  },

  // main 영역 좌/우/하단 패널 (USplitter)
  // - sizeUnit 'px': 고정 폭 (창 크기가 바뀌어도 유지, main 만 늘고 줄어듦)
  // - sizeUnit '%' : 전체 폭 대비 비율 (창 크기에 비례) 예) defaultSize: 20, minSize: 15, maxSize: 30
  // - defaultSize / minSize / maxSize 는 모두 sizeUnit 단위
  // - left/right 를 같은 단위로 맞출 것: 섞으면 창 크기 변경 시 '%' 패널 비율이 조금씩 달라짐
  panels: {
    left: {
      enabled: true,
      sizeUnit: 'px' as 'px' | '%',
      defaultSize: 260,
      // sidebar 아이콘 모드 폭(48px)과 같게. 더 좁게 끌면 48px 에 붙고, 절반(24px) 아래로 가면 접힘
      minSize: 48,
      maxSize: 420
    },
    right: {
      enabled: true,
      sizeUnit: 'px' as 'px' | '%',
      defaultSize: 300,
      minSize: 20,
      maxSize: 480
    },
    // workspace layout 의 하단 패널 (크기 = 높이)
    bottom: {
      enabled: true,
      sizeUnit: 'px' as 'px' | '%',
      defaultSize: 240,
      minSize: 20,
      maxSize: 600
    }
  },

  footer: {
    copyright: 'GOF'
  }
})
