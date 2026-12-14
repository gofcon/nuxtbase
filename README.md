# nuxtbase

GOF Nuxt 앱 공통 base layer. [Nuxt UI](https://ui.nuxt.com) v4 + [@nuxt/image](https://image.nuxt.com) 기반.

## 사용법

```ts
// 앱의 nuxt.config.ts
export default defineNuxtConfig({
  extends: ['github:gofcon/nuxtbase'] // 버전 고정 권장: 'github:gofcon/nuxtbase#v1.0.0'
})
```

앱에는 `@nuxt/ui`, `@nuxt/image`, `@nuxtjs/i18n`, `tailwindcss` 를 설치해야 합니다.

### 아이콘

아이콘 데이터는 `@iconify-json/<세트>` 패키지로 설치되어 있어 외부 요청 없이 그려집니다 (화면에 쓴 아이콘만 포함). 앱에서 쓰려면 앱에도 같은 패키지를 설치합니다.

| 세트 | 이름 예 | 용도 |
|---|---|---|
| Lucide | `i-lucide-house` | 기본 (Nuxt UI 내부 아이콘과 같은 세트) |
| Tabler | `i-tabler-receipt` | lucide 에 없는 아이콘 (같은 선 두께 2 스타일) |
| Phosphor | `i-ph-caret-left-bold` | 두께·채움 변형 (`-thin` `-light` `-bold` `-fill` `-duotone`) |
| Simple Icons | `i-simple-icons-google` | 브랜드 로고 (단색) |

## 포함 기능

| 구분 | 내용 |
|---|---|
| 색상 | 회사 고유색 `gof` semantic color (`app/assets/css/main.css`) |
| Header | full width, gof 배경(light/dark 공통), navigation menu, left/right 패널 컨트롤러 |
| Layout `default` | left \| main \| right (USplitter, resize/collapse) |
| Layout `workspace` | left \| (main \| right) / bottom 중첩 splitter |
| Sidebar | `AppSidebar`(틀) + `AppSidebarMenu`(메뉴, 검색, 아이콘 모드) |
| Footer | copyright |
| 다국어 | `@nuxtjs/i18n` 한국어(기본) / 영어, 사용자 메뉴에서 언어 선택 |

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

`label` / `description` 에 번역 키(`"menu.home"`)를 적으면 현재 언어로 번역됩니다. 키가 아닌 일반 문자열은 그대로 표시됩니다.

### 다국어 (`@nuxtjs/i18n`)

- 언어: 영어(`en`, 기본) / 한국어(`ko`). URL 은 언어와 상관없이 같습니다 (`no_prefix`).
- 언어 결정: cookie(`i18n_locale`) → 없으면 브라우저 언어 → 없으면 `en` (`defaultLocale`). 로그인 후 사용자 메뉴의 "언어" 에서 바꾸면 cookie 에 저장됩니다.
- layer 문구의 키는 `nuxtbase.*` 입니다 (`i18n/locales/ko.json`, `en.json`). Nuxt UI 컴포넌트 자체 문구(닫기 등)와 html `lang` 도 현재 언어를 따릅니다.
- 앱의 번역: 앱의 `i18n/locales/<code>.json` 에 두고 `nuxt.config.ts` 에 파일만 적으면 layer 번역과 합쳐집니다. 같은 키를 적으면 앱의 문구가 우선합니다 (layer 문구 바꾸기).
- 번역이 없을 때: 현재 언어에 없는 키는 기본 언어(`defaultLocale`)의 값으로 나옵니다 (`i18n/i18n.config.ts` 의 `fallbackLocale`, 앱이 `defaultLocale` 을 바꾸면 따라감). 어느 언어에도 없으면 키 이름이 그대로 나옵니다.
- 값을 빈 문자열(`""`)로 두면 "번역 있음" 으로 처리되어 빈 글자가 나옵니다. layer 문구를 그대로 쓸 키는 앱 파일에 적지 않습니다.

```ts
// 앱의 nuxt.config.ts
export default defineNuxtConfig({
  i18n: {
    locales: [
      { code: 'ko', file: 'ko.json' },
      { code: 'en', file: 'en.json' }
    ]
  }
})
```

```vue
<UButton :label="$t('order.save')" />
<script setup lang="ts">
const { t } = useI18n()
</script>
```

### 화면 골격과 header 오른쪽

`app.vue` 가 header / main(layout + 페이지) / footer 를 그립니다. layout 은 main 안의 구성만 담당합니다.

- 패널 없는 layout(`landing`)은 header 의 패널 컨트롤러를 숨깁니다. 앱에서 패널 없는 layout 을 만들면 `app.config` 의 `header.noControllerLayouts` 에 추가합니다.
- header / footer 숨김: `definePageMeta({ header: false, footer: false })` (예: `/login`)
- header 오른쪽, 모든 페이지 공통: 앱에서 `app/components/AppHeaderRight.vue` 를 만들면 덮어씁니다.
- 특정 페이지의 액션 버튼: `<AppActions>` 로 감쌉니다. 데스크톱은 header 오른쪽, 모바일은 footer 바 가운데(메뉴 버튼 옆)에 나오고 화면 크기가 바뀌면 옮겨갑니다. 브라우저에서만 그려집니다.

```vue
<AppActions>
  <UButton icon="i-lucide-save" label="저장" :ui="{ label: 'sr-only sm:not-sr-only' }" @click="save" />
</AppActions>
```

| 쓰는 방법 | 데스크톱 | 모바일 |
|---|---|---|
| `<AppActions>` | header | footer 바 (`mobileControlsInFooter: false` 거나 `footer: false` 면 header) |
| `<ClientOnly><Teleport to="#header-actions">` | header | header |
| `<ClientOnly><Teleport to="#footer-actions">` | (안 보임) | footer 바 |

footer 바로 간 버튼은 페이지가 준 color / variant 와 상관없이 다른 footer 버튼과 같은 ghost 모양(투명 배경, 둥근 모양, 높이 32px)이 됩니다. 모바일 footer 바는 좁으므로 주요 버튼 1~2개만 두고, 글자는 `sr-only sm:not-sr-only` 로 좁은 화면에서 숨기는 것을 권장합니다.

앱에서는 `app.vue` 를 덮어쓰지 않는 것을 권장합니다. 덮어쓰면 layer 의 `app.vue` 수정이 반영되지 않습니다.

- 공통 모달·확인 창 등 앱 전체에 한 번 두는 요소: `app/components/AppOverlays.vue` 로 덮어씁니다 (`UApp` 안에서 그려짐).
- 앱 시작 시 동작(route 감시 등): `app/plugins/` 의 plugin 으로 둡니다.
- 그래도 `app.vue` 를 덮어쓴다면 `useSiteHead()` 호출과 UMain 의 `min-h-0` 를 유지해야 합니다.

### 페이지별 패널 (`definePageMeta({ panels })`)

패널 layout(`default`, `workspace`)에서 페이지마다 left / right / bottom 을 다르게 지정합니다.

```ts
definePageMeta({
  layout: 'workspace',
  panels: {
    left: { open: false },                // 들어올 때 닫힌 상태
    right: { component: 'KicsDetail', size: 480, maxSize: 640 },  // 내용, 크기 지정
    bottom: false                         // 이 페이지에서 패널과 컨트롤러 없앰
  }
})
```

- `open`: 들어올 때 열림 / 닫힘. 이 페이지에서 사용자가 바꾼 상태는 cookie 에 저장하지 않고, `open` 이 없는 페이지로 가면 원래 상태로 돌아갑니다.
- `component`: 전역 컴포넌트 이름(`app/components/global/` 또는 `*.global.vue`) 또는 `() => import('~/components/KicsDetail.vue')`. 없으면 `AppLeftPanel` / `AppRightPanel` / `AppBottomPanel`.
- `size`: 들어올 때 크기 (단위는 `app.config` 의 `sizeUnit`). 이 페이지에서 드래그로 바꾼 크기는 cookie 에 저장하지 않고, `size` 가 없는 페이지로 가면 원래 크기로 돌아갑니다.
- `minSize` / `maxSize`: 이 페이지에서만 쓰는 드래그 범위. 없으면 `app.config` 값입니다.
- `false`: 패널, header 컨트롤러, 단축키가 모두 빠집니다.
- `teleport: true`: 패널을 빈 대상으로 두고, 페이지가 `<AppPanelTeleport to="left">...</AppPanelTeleport>` 로 내용을 보냅니다. 페이지의 상태를 그대로 쓸 수 있습니다 (브라우저에서만 그려짐). 직접 다루려면 `usePanelTargets()` 의 `leftTarget` / `rightTarget` / `bottomTarget` 을 씁니다.

페이지 안에서 layout 을 직접 그리면 패널 내용을 slot 으로 넣을 수 있습니다. 내용이 페이지 템플릿이라 페이지 상태를 그대로 쓰고, 서버 렌더에도 포함됩니다 (대신 화면 이동 시 layout 이 다시 만들어짐).

```vue
<script setup lang="ts">
// pageLayout: header / footer 가 패널 컨트롤러를 표시하도록 실제 layout 이름을 알려줌
definePageMeta({ layout: false, pageLayout: 'workspace', panels: { right: { size: 420 } } })
const count = ref(0)
</script>

<template>
  <NuxtLayout name="workspace">
    <template #left>
      <p>{{ count }}</p>
    </template>
    <UButton :label="`count: ${count}`" @click="count++" />
    <template #bottom>…</template>
  </NuxtLayout>
</template>
```

### 모바일

`app.config` 의 `header.mobileControlsInFooter` (기본 `true`) 면 모바일(lg 미만)에서 메뉴 버튼과 left / right 패널 컨트롤러가 화면 아래 footer 바로 옮겨집니다. footer 바는 1/4 | 1/2 | 1/4 로 나뉩니다. left / right 버튼은 패널이 없어 버튼이 빠져도 자리를 지켜 항상 같은 위치(1/8, 7/8)에 있고, 가운데 1/2 에 메뉴와 페이지 액션을 같은 간격으로 놓습니다 (메뉴만 있으면 화면 가운데, 메뉴 + 액션 1개면 4개가 같은 간격). 모바일에서 화면을 덮는 것(패널, 메뉴)은 하나만 열립니다. 메뉴 drawer 는 하위 메뉴를 모두 펼친 상태로 열립니다(`header.mobileMenuExpanded`, 기본 `true`). 특정 항목만 접어 두려면 메뉴 데이터에 `"defaultOpen": false` 를 줍니다.

### 공통 컴포넌트

- `IconText`: 제목이나 라벨처럼 글자만 있는 곳에 아이콘 + 글자.
  `<IconText as="h3" icon="i-lucide-align-left" icon-class="text-primary">목차</IconText>`
  - 아이콘 크기는 글자 크기를 따라갑니다(1.15em). `icon-class="size-5"` 처럼 넘기면 그 값이 이깁니다.
  - 화면이 좁을 때 아이콘만 보이려면 `label-class="sr-only sm:not-sr-only"`. 글자는 화면에서만 숨고 스크린리더(sr)는 계속 읽습니다 (`hidden` 은 스크린리더에서도 사라지므로 쓰지 않음).
  - `icon-position="right"`, `:truncate="false"`, `as` 에 태그나 컴포넌트(`NuxtLink` 등)를 넘길 수 있습니다.
  - 아이콘만 쓸 때는 `UIcon`, 클릭하는 요소는 `UButton`, 상태 표시는 `UBadge` 를 씁니다.

### 컴포넌트 / layout / composable

layer 의 컴포넌트 위치:

- `app/components/app/App*.vue`: 화면 골격(header, footer, 패널, 사용자 메뉴, 액션 등). 이름은 파일 이름 그대로 `AppHeader`, `AppLeftPanel` …
- `app/components/*.vue`: 화면 어디서나 쓰는 범용 부품 (`IconText`)

앱에서 **같은 이름**의 컴포넌트를 만들면 덮어씁니다. 덮어쓰기는 경로가 아니라 이름으로 정해지므로 `app/components/AppLeftPanel.vue` 든 `app/components/app/AppLeftPanel.vue` 든 됩니다.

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
