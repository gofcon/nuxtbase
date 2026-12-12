# nuxtbase

GOF Nuxt 앱 공통 base layer. [Nuxt UI](https://ui.nuxt.com) v4 + [@nuxt/image](https://image.nuxt.com) 기반.

## 사용법

```ts
// 앱의 nuxt.config.ts
export default defineNuxtConfig({
  extends: ['github:gofcon/nuxtbase'] // 버전 고정 권장: 'github:gofcon/nuxtbase#v1.0.0'
})
```

앱에는 `@nuxt/ui`, `@nuxt/image`, `tailwindcss` 를 설치해야 합니다.

## 포함 기능

| 구분 | 내용 |
|---|---|
| 색상 | 회사 고유색 `gof` semantic color (`app/assets/css/main.css`) |
| Header | full width, gof 배경(light/dark 공통), navigation menu, left/right 패널 컨트롤러 |
| Layout `default` | left \| main \| right (USplitter, resize/collapse) |
| Layout `workspace` | left \| (main \| right) / bottom 중첩 splitter |
| Sidebar | `AppSidebar`(틀) + `AppSidebarMenu`(메뉴, 검색, 아이콘 모드) |
| Footer | copyright |

단축키: `Ctrl+B` left, `Ctrl+Alt+B` right, `Ctrl+J` bottom(workspace) 패널 접기/펼치기.

## 앱에서 바꾸기

### 설정 (`app/app.config.ts`)

```ts
export default defineAppConfig({
  site: { name: 'my-app', logo: '/images/my-logo.png' },
  header: { fullWidth: true },
  sidebar: { iconOnlyBelow: 140, search: true },
  panels: {
    left: { enabled: true, sizeUnit: 'px', defaultSize: 260, minSize: 48, maxSize: 420 },
    right: { enabled: false }
  }
})
```

### 메뉴 데이터

메뉴는 JSON 파일이며 `useMenu('<이름>')` 으로 읽습니다 (빌드 시 포함).

- 기본 파일: `app/data/menus/header.json`, `app/data/menus/sidebar.json`
- 앱의 `app/data/menus/<이름>.json` 에 같은 이름으로 두면 그 파일이 우선
- 또는 앱의 `nuxt.config.ts` 에서 경로 지정

```ts
export default defineNuxtConfig({
  menus: { sidebar: './app/data/my-sidebar.json' }
})
```

sidebar 메뉴는 배열의 배열이면 그룹 사이에 구분선, `{ "type": "label" }` 항목은 그룹 제목입니다.

### 컴포넌트 / layout / composable

앱에서 같은 경로·이름으로 만들면 덮어씁니다 (예: `app/components/AppLeftPanel.vue`).

## 개발

layer 자체를 확인할 때는 `.playground` 데모 앱을 실행합니다. `.playground` 는 앱에 포함되지 않습니다.

```
nuxtbase/
├─ app/, server/, modules/, public/   ← 앱에 합쳐지는 layer 코드 (페이지는 /login 만)
└─ .playground/                       ← 데모 앱 (extends: ['..']): 데모 페이지, 데모 메뉴
```

```bash
pnpm install    # postinstall: nuxt prepare .playground
pnpm dev        # nuxt dev .playground (루트의 .env 사용)
pnpm lint
pnpm typecheck
pnpm db:push    # .env 의 DATABASE_URL DB 에 로그인 테이블 생성
```

layer 의 기본 메뉴(`app/data/menus/*.json`)는 비어 있습니다. 앱에서 같은 이름의 파일로 채웁니다.
