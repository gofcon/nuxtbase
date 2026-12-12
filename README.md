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

```bash
pnpm install
pnpm dev        # layer 자체 미리보기
pnpm lint
pnpm typecheck
```
