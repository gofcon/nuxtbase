type PanelMobileSize = 'xs' | 'sm' | 'md' | 'lg' | 'full'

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
    // 모바일 브라우저 주소창 색 (gof-500), manifest 의 theme_color
    themeColor: '#505f6d',

    // PWA manifest (/site.webmanifest). name / description / theme_color 는 위 site 값을 씀
    // 앱에서는 바꿀 항목만: site: { manifest: { shortName: 'GLog' } }
    manifest: {
      // 홈 화면 아이콘 아래 짧은 이름 (12자 안팎). 없으면 site.name
      shortName: undefined as string | undefined,
      // 홈 화면에서 열 때 첫 주소 (id 로도 사용: 브라우저가 같은 앱으로 알아보는 기준)
      startUrl: '/',
      // 앱 창으로 보일 주소 범위 (벗어나면 브라우저 화면)
      scope: '/',
      // standalone: 주소창 없는 앱 창 / fullscreen / minimal-ui / browser
      display: 'standalone' as 'standalone' | 'fullscreen' | 'minimal-ui' | 'browser',
      // 앱을 열 때 잠깐 보이는 시작 화면 배경
      backgroundColor: '#ffffff',
      // 화면 방향 고정 (portrait 등). 없으면 기기 설정을 따름
      orientation: undefined as 'any' | 'natural' | 'portrait' | 'landscape' | undefined,
      // 아이콘 (public 경로). 앱 public/ 에 같은 이름 파일을 넣으면 그 그림이 쓰임
      // purpose: 'maskable' 은 가운데 80% 안에 로고를 둔 그림 (안드로이드에서 모양에 맞게 잘림)
      icons: [
        { src: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { src: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' }
      ] as { src: string, sizes: string, type?: string, purpose?: 'any' | 'maskable' | 'monochrome' }[],
      // 휴대폰 "공유" 목록에 이 앱이 나타나게 (설치된 앱, 안드로이드 Chrome 등. iOS Safari 는 지원 안 함)
      // 공유한 내용을 받을 페이지(action)는 앱이 만듦. GET 이면 ?title=&text=&url= 로 전달
      //   shareTarget: { action: '/share', method: 'GET', params: { title: 'title', text: 'text', url: 'url' } }
      shareTarget: undefined as {
        action: string
        method?: 'GET' | 'POST'
        enctype?: 'application/x-www-form-urlencoded' | 'multipart/form-data'
        params: { title?: string, text?: string, url?: string }
      } | undefined
    }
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
    home: '/',
    // 로그인 방법: google (GOOGLE_CLIENT_ID / SECRET 필요), email (이메일 · 비밀번호, 가입 포함)
    providers: ['google'] as ('google' | 'email')[],
    // /api/** 를 로그인 필수로 (서버 middleware). 세션 없는 웹훅 등은 publicApiRoutes 에
    protectApi: false,
    // 로그인 없이 부를 수 있는 API (protectApi 가 true 일 때). /api/auth/** 와 /api/_* 는 항상 공개
    // - '/api/health': 이 경로만 / '/api/public/**': 아래 전부 / { path: '/api/hook', methods: ['POST'] }
    publicApiRoutes: [] as (string | { path: string, methods?: string[] })[],
    // 조직 · 멤버 (better-auth organization 플러그인)
    organization: {
      enabled: false,
      // 한 사용자가 속할 수 있는 조직 수
      limit: 3,
      // 처음 로그인할 때 개인 조직을 만들고 활성 조직으로 지정 (조직이 하나도 없을 때만)
      autoPersonalOrg: true,
      // 개인 조직 이름 ({name}: 사용자 이름, 없으면 이메일 앞부분)
      personalOrgName: '{name}의 공간'
    }
  },

  // 개인 색 (사용자마다 하나, user.color). 화면 설정(GBlockAppearance)에서 고름
  personalColor: {
    enabled: true,
    // 고르지 않은 사용자의 색
    default: '#4f46e5',
    // 고를 수 있는 색 (id 는 번역 키 nuxtbase.appearance.colors.<id>, 없으면 id 그대로 표시)
    presets: [
      { id: 'indigo', color: '#4f46e5' },
      { id: 'orange', color: '#c2410c' },
      { id: 'emerald', color: '#059669' },
      { id: 'sky', color: '#0284c7' },
      { id: 'violet', color: '#7c3aed' },
      { id: 'rose', color: '#e11d48' },
      { id: 'amber', color: '#b45309' }
    ] as { id: string, color: string }[]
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
      maxSize: 420,
      // 모바일(lg 미만)에서 slideover 로 열 때 폭: xs(20rem, 기본) | sm | md | lg | full
      // 페이지마다: definePageMeta({ panels: { left: { mobileSize: 'md' } } })
      mobileSize: 'xs' as PanelMobileSize
    },
    right: {
      enabled: true,
      sizeUnit: 'px' as 'px' | '%',
      defaultSize: 300,
      minSize: 20,
      maxSize: 480,
      mobileSize: 'xs' as PanelMobileSize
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
