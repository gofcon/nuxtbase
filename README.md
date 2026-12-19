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

### 홈 화면 설치 (PWA manifest)

`/site.webmanifest` 는 서버가 `app.config` 의 `site` 값으로 만듭니다 (`server/routes/site.webmanifest.ts`). `name`, `description`, `theme_color` 는 `site.name` / `site.description` / `site.themeColor`, `lang` 은 i18n `defaultLocale` 입니다. 나머지는 `site.manifest` 로 바꿉니다 (적은 항목만 바뀌고 나머지는 layer 값).

```ts
site: {
  name: 'GLog — Local-First Lifelog',
  manifest: { shortName: 'GLog', backgroundColor: '#0b0b0f' }
}
```

| `site.manifest` | 기본값 | 뜻 |
|---|---|---|
| `shortName` | `site.name` | 홈 화면 아이콘 아래 짧은 이름 (12자 안팎) |
| `startUrl` | `/` | 홈 화면에서 열 때 첫 주소 (`id` 로도 씀) |
| `scope` | `/` | 앱 창으로 보일 주소 범위 |
| `display` | `standalone` | 주소창 없는 앱 창 (`fullscreen`, `minimal-ui`, `browser`) |
| `backgroundColor` | `#ffffff` | 앱을 열 때 시작 화면 배경 |
| `orientation` | 없음 | 화면 방향 고정 (`portrait` 등) |
| `icons` | `android-chrome-192x192.png`, `512x512.png` | `{ src, sizes, type, purpose }` 배열 |
| `shareTarget` | 없음 | 휴대폰 "공유" 목록에 이 앱이 나타나게 (아래) |

- **공유 목록에 나타나게** (`shareTarget`): 설치된 앱에서 다른 앱의 "공유" 를 누르면 목록에 이 앱이 보이고, 고르면 `action` 페이지가 열립니다.
  ```ts
  manifest: {
    shareTarget: {
      action: '/share',                                    // 열 페이지 (앱이 만듦)
      method: 'GET',                                       // 내용을 주소 뒤에 붙여 전달 → /share?title=&text=&url=
      params: { title: 'title', text: 'text', url: 'url' } // 각 값을 어떤 이름으로 받을지
    }
  }
  ```
  - 받는 페이지에서는 `useRoute().query` 로 읽습니다. 앱에 따라 주소를 `url` 대신 `text` 안에 넣어 보내기도 합니다 (playground `pages/share.vue` 참고).
  - 안드로이드 Chrome·Edge 등에서 **설치한 앱**만 나타납니다. iOS Safari 는 지원하지 않습니다. 설정을 바꾸면 앱을 다시 설치해야 반영되는 기기가 많습니다.
  - 파일 공유(`POST` + `multipart/form-data`)는 받는 서버 처리나 서비스 워커가 따로 필요합니다.
- 아이콘 그림만 바꿀 때는 앱 `public/` 에 같은 이름의 파일(`android-chrome-*.png`, `apple-touch-icon.png`, `favicon.*`)을 넣습니다.
- 서버 없이 정적 배포(`nuxt generate`)하는 앱은 `nitro.prerender.routes` 에 `/site.webmanifest` 를 추가해야 파일이 만들어집니다.
- manifest 는 설치 정보만 정합니다. 오프라인 동작·푸시 알림은 서비스 워커(예: `@vite-pwa/nuxt`)가 필요합니다.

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
- `mobileSize`: 모바일(lg 미만)에서 left / right 패널이 slideover 로 열릴 때 폭. `xs`(20rem) · `sm`(24rem) · `md`(28rem) · `lg`(32rem) · `full`(화면 전체). 없으면 `app.config` 의 `panels.left.mobileSize` / `panels.right.mobileSize` (기본 `xs`).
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

### 공통 컴포넌트 (`G*`)

회사 공통 UI 는 `app/components/g/` 에 있고 이름이 `G` 로 시작합니다. (Nuxt UI 는 `U*`, 화면 골격은 `App*`). 단독 컴포넌트는 `g/` 바로 아래(`GIconText` 등), 다른 `G*` 를 조합한 컴포넌트는 `g/block/` 에 있고 이름이 `GBlock` 으로 시작합니다 (`g/block/Section.vue` → `GBlockSection`). playground 의 `/components` 에서 예시를 볼 수 있습니다.

- `GIconText`: 제목이나 라벨처럼 글자만 있는 곳에 아이콘 + 글자.
  `<GIconText as="h3" icon="i-lucide-align-left" icon-class="text-primary">목차</GIconText>`
  - 아이콘 크기는 글자 크기를 따라갑니다(1.15em). `icon-class="size-5"` 처럼 넘기면 그 값이 이깁니다.
  - 화면이 좁을 때 아이콘만 보이려면 `label-class="sr-only sm:not-sr-only"`. 글자는 화면에서만 숨고 스크린리더(sr)는 계속 읽습니다 (`hidden` 은 스크린리더에서도 사라지므로 쓰지 않음).
  - `icon-position="right"`, `:truncate="false"`, `as` 에 태그나 컴포넌트(`NuxtLink` 등)를 넘길 수 있습니다.
  - 아이콘만 쓸 때는 `UIcon`, 클릭하는 요소는 `UButton`, 상태 표시는 `UBadge` 를 씁니다.
- `GBlockSectionHeader`: 섹션 제목 줄. 아이콘 + 제목 (+ 설명) | 오른쪽 버튼.
  `<GBlockSectionHeader :title="$t('settings.title')" icon="i-lucide-palette" :actions="[{ label: $t('save'), icon: 'i-lucide-check', loading: saving, onClick: save }]" />`
  - `actions`: Nuxt UI 버튼 props 배열 (기본 `size: 'sm'`). 아이콘만 있는 버튼은 `'aria-label'` 도 줍니다.
  - `#actions` 슬롯: 버튼이 아닌 요소(검색창 등). 버튼보다 왼쪽에 놓입니다.
  - `description`, `as`(기본 `h2`), `icon-class`(기본 `text-primary`), `ui`(부분별 class) 를 받습니다.
- `GBlockConfirm` + `useConfirm()`: 확인 / 취소 창. `await` 로 선택(true / false)을 받습니다 (Nuxt UI `UModal` + `useOverlay`).
  ```ts
  const confirm = useConfirm()
  const ok = await confirm({ title: t('doc.deleteTitle'), description: t('doc.deleteMessage'), confirmLabel: t('common.delete'), destructive: true })
  if (!ok) return
  ```
  - 취소·Esc·바깥 클릭은 `false`. 버튼 기본 글자는 `nuxtbase.confirm.ok` / `cancel`.
  - `destructive`: 빨간 경고 아이콘과 확인 버튼. `icon` 으로 아이콘을 바꾸거나 `null` 로 없앱니다.
  - `onConfirm`: 확인 뒤 실행할 작업. 끝날 때까지 확인 버튼이 loading 이고 창이 유지되며, 오류가 나면 창이 열린 채로 남습니다 (오류 안내는 `onConfirm` 안에서).
- `GBlockSection` + `GBlockSettingRow`: 설정 화면 틀. 섹션(제목 줄 + 본문 + `#footer`) 안에 "이름 (+ 설명) | 컨트롤" 줄을 둡니다.
  ```vue
  <GBlockSection :title="$t('settings.appearance')" icon="i-lucide-palette" divided>
    <GBlockSettingRow :label="$t('settings.darkMode')" :description="$t('settings.darkModeHelp')" for="dark-mode">
      <USwitch id="dark-mode" v-model="dark" />
    </GBlockSettingRow>
    <template #footer>
      <UButton :label="$t('common.save')" />
    </template>
  </GBlockSection>
  ```
  - `GBlockSection`: `variant` 은 `card`(테두리 상자, 기본) / `plain`(테두리 없음). `divided` 면 본문 줄 사이에 구분선 (`plain` 이면 제목 아래에도). 제목 관련 props·슬롯은 `GBlockSectionHeader` 와 같고, `as="h3"` 이면 제목이 한 단계 작아집니다. 제목 크기 등은 `:ui="{ title: 'text-xl' }"` (`ui` 항목: `root`, `header`, `body`, `footer`, `title`, `icon`, `description`, `actions`).
  - `GBlockSettingRow`: `label`, `description`, `icon`, `for`(컨트롤의 id → 이름을 눌러도 컨트롤로 이동, 스크린리더가 라벨로 읽음). 컨트롤은 이름 오른쪽에 두고, 이름 칸(최소 12rem)과 한 줄에 들어가지 않으면 아래로 내려갑니다 (스위치는 모바일에서도 오른쪽, 넓은 선택 상자는 아래). `stacked` 면 항상 아래(넓은 입력 등).
- `GBadge` + `defineBadgeMap`: 값에 따라 글자·색·아이콘이 정해지는 배지 (`UBadge` + 대응표).
  ```ts
  // app/utils/badges.ts (한 곳에 정의)
  export const roleBadges = defineBadgeMap({
    owner: { label: 'role.owner', color: 'warning', icon: 'i-lucide-crown', title: 'role.ownerHelp' },
    admin: { label: 'role.admin', color: 'info' },
    member: { label: 'role.member' }
  })
  ```
  ```vue
  <GBadge :value="member.role" :map="roleBadges" />
  ```
  - 항목: `label`, `title`(마우스를 올리면 나오는 설명) 은 번역 키 가능. `color`, `variant`, `icon`.
  - 기본 `size="sm"`, `variant="subtle"`, 색 `neutral`. `color` / `variant` props 를 주면 표보다 우선합니다.
  - 표에 없는 값은 회색으로 값 그대로, 값이 비어 있으면(`null`, `''`) 그리지 않습니다.
- `GTime` + `useFormat()`: 화면 언어(i18n)를 따르는 날짜·숫자 형식. `toLocaleString()` 은 브라우저 언어를 따라 화면 언어와 어긋날 수 있으니 이것을 씁니다.
  ```vue
  <GTime :value="row.createdAt" />                <!-- 2026. 12. 14. 오후 3:20 -->
  <GTime :value="row.createdAt" format="date" />  <!-- date | time | dateTime(기본) -->
  <GTime :value="row.createdAt" relative />       <!-- 3분 전 (1분마다 갱신) -->
  ```
  ```ts
  const f = useFormat()
  f.date(v) / f.dateTime(v) / f.time(v) / f.relative(v)  // 두번째 인자로 Intl 옵션
  f.number(1234.5)   // 1,234.5
  f.bytes(1536000)   // 1.5 MB
  ```
  - `GTime` 은 `<time datetime>` 으로 그리고, 마우스를 올리면 정확한 시각을 보여줍니다. 값이 없으면 `placeholder`(기본 `-`).
  - 시간대: SSR 은 서버 기준으로 그린 뒤 브라우저에서 사용자 기준으로 다시 맞춥니다. `useFormat` 을 직접 쓸 때는 실행 환경 기준입니다.
- `GLoading`: 로딩 표시 (도는 아이콘 + 문구, 기본 "불러오는 중…").
  ```vue
  <GLoading v-if="pending" />                          <!-- block: 영역 가운데 -->
  <GLoading variant="inline" size="sm" :label="…" />   <!-- 글자 옆 -->
  <div class="relative">…<GLoading v-if="saving" variant="overlay" /></div>  <!-- 내용 위를 덮음 -->
  ```
  - `delay`(ms): 그 시간 안에 끝나면 보이지 않습니다 (빠른 요청의 깜빡임 방지). `label=""` 이면 아이콘만.
  - 아이콘은 Nuxt UI 로딩 아이콘(`appConfig.ui.icons.loading`)을 따릅니다. 빈 상태는 Nuxt UI `UEmpty` 를 씁니다.
- 툴팁 (`GHint`): `GBlockSectionHeader` / `GBlockSection` / `GBlockSettingRow` 에 `tooltip="…"` 을 주면 제목·이름 옆에 ⓘ 아이콘이 붙고, 마우스를 올리거나 Tab 으로 가면 설명이 보입니다. `actions` 버튼에도 `tooltip` 을 줄 수 있습니다 (아이콘만 있는 버튼은 `aria-label` 대신 써도 됨).
  ```vue
  <GBlockSettingRow :label="$t('sync')" :tooltip="$t('syncHelp')">…</GBlockSettingRow>
  <GBlockSection :title="…" :actions="[{ icon: 'i-lucide-plus', tooltip: $t('add'), onClick: add }]">
  <GBlockHintText as="h3" icon="i-lucide-cloud" :hint="$t('syncHelp')">{{ $t('sync') }}</GBlockHintText>  <!-- 글자 + ⓘ -->
  <GHint :text="$t('help')" />  <!-- ⓘ 만 -->
  ```
  - `GBlockHintText` 는 `GIconText` + `GHint` 입니다. ⓘ 는 `as` 태그(제목, `label`) 밖에 붙습니다. `class` 는 바깥 묶음, 안쪽 글자는 `textClass`, 툴팁 옵션은 `hintTooltip`.
  - 터치 화면은 마우스를 올릴 수 없어 툴팁이 잘 열리지 않습니다. 꼭 알아야 하는 내용은 `description` 에 씁니다.
- `useNotify()`: 알림 toast. 종류별 색과 아이콘을 한 곳에서 정합니다 (아이콘은 Nuxt UI 의 `app.config` `ui.icons.success / error / warning / info`).
  ```ts
  const notify = useNotify()
  notify.success(t('doc.saved'))
  notify.error(t('doc.saveFailed'), t('doc.tryAgain'))
  notify.fromError(err)                       // "작업에 실패했습니다" + 오류에서 꺼낸 문구
  notify.fromError(err, t('doc.saveFailed'))  // 제목 지정
  ```
  - `info`, `warning` 도 같은 모양입니다. 세 번째 인자로 toast 옵션(`duration`, `actions` 등)을 더합니다.
  - `toErrorMessage(err, fallback)`: 오류 객체에서 문구를 꺼내는 함수 (서버의 `statusMessage` → `message` → 오류의 `message`).
  - `$api` 의 오류 알림도 `useNotify` 를 씁니다. `$api` 를 쓰면 실패 알림이 이미 뜨므로 `catch` 에서 다시 알리지 않습니다 (알림을 직접 하려면 `{ silent: true }`).

### 로그인 (better-auth)

`app.config` 의 `auth`:

```ts
auth: {
  loginPath: '/login',
  home: '/',
  providers: ['google', 'email'],   // google: Google 버튼, email: 이메일 · 비밀번호 (가입 포함)
  protectApi: true,                 // /api/** 를 로그인 필수로 (기본 false)
  publicApiRoutes: [                // protectApi 일 때 로그인 없이 부를 수 있는 API
    '/api/health',                  // 이 경로만
    '/api/public/**',               // 아래 전부
    { path: '/api/hook', methods: ['POST'] }
  ],
  organization: { enabled: true, limit: 3, autoPersonalOrg: true, personalOrgName: '{name}의 공간' }
}
```

- `.env` 의 `BETTER_AUTH_URL` 이 앱 주소입니다. 다른 주소에서도 로그인 요청을 받으려면 `BETTER_AUTH_TRUSTED_ORIGINS` 에 쉼표로 적습니다 (`*` 가능). `pnpm dev` 에서는 localhost 의 모든 포트를 믿습니다.
- `protectApi` 는 `OPTIONS` 도 막습니다. 다른 도메인에서 부르는 API(CORS)는 `publicApiRoutes` 에 `methods: ['OPTIONS', …]` 를 함께 적습니다.
- `/api/auth/**`(로그인) 와 `/api/_*`(Nuxt 내부) 는 항상 공개입니다. 웹훅처럼 세션 없이 오는 API 는 `publicApiRoutes` 에 넣고, 핸들러에서 토큰 · 서명을 직접 검사합니다.
- 화면: `useAuth()` → `user`, `loggedIn`, `signIn('google')`, `signInEmail()`, `signUpEmail()`, `signOut()`, `fetchSession()`, `client` (better-auth client 그대로, 조직 API 포함). 로그인이 필요한 페이지는 `definePageMeta({ auth: true })`.
- 서버: `getAuthSession(event)` (없으면 null), `requireAuthSession(event)` / `requireUser(event)` (없으면 401). 한 요청에서 여러 번 불러도 세션은 한 번만 읽습니다.
- 사용자 메뉴 `AppUserMenu` 에 앱 메뉴를 더하려면 `:items="[[{ label: '설정', icon: 'i-lucide-settings', to: '/settings' }]]"` (언어 아래, 로그아웃 위). 조직이 2개 이상이면 조직 전환 메뉴가 생깁니다.

**앱에서 better-auth 옵션 더하기** (`server/plugins/auth.ts`):

```ts
export default defineNitroPlugin(() => {
  defineNuxtbaseAuth({
    user: { additionalFields: { plan: { type: 'string', required: false, input: false } } },
    databaseHooks: { user: { create: { after: async (user) => { /* 앱 데이터 준비 */ } } } },
    trustedOrigins: ['https://app.example.com'],
    // 세션 조회 · /api/auth/** 전에 끝나야 하는 일 (새 열 만들기 등)
    ready: () => prepareAppSchema(),
    // organization 플러그인 옵션 (초대 메일 등)
    organization: { sendInvitationEmail: async ({ email, id }) => { /* 메일 보내기 */ } }
  })
})
```

- `plugins` · `trustedOrigins` 는 이어 붙이고, `user.additionalFields` 는 합치고, `databaseHooks` 는 layer 것 다음에 차례로 실행합니다. 나머지 값은 앱 값이 이깁니다. `database` 를 주면 layer 의 drizzle 연결 대신 그것을 씁니다.
- `ready`: better-auth 는 스키마 검사 실패를 프로세스가 끝날 때까지 기억합니다. 앱이 열을 더하는 일은 `ready` 에서 하면 세션 조회보다 먼저 끝납니다.

**DB 테이블** (`server/database/schema.ts`): better-auth 가 쓰는 테이블은 better-auth 기본 열 이름(camelCase: `emailVerified`, `userId`, `createdAt` …)을 씁니다. 앱이 만드는 테이블은 snake_case 로 구분합니다. 테이블을 만들거나 바꾸려면 `pnpm db:push` (`.env` 의 `DATABASE_URL` DB 에 반영). 자주 찾는 열(`userId`, `organizationId`, 초대 `email` 등)에는 인덱스가 있습니다. 로그인 · 조직 조회는 테이블 관계(`relations`)로 묶어 쿼리 수를 줄입니다 (`advanced.database.joins`). `defineNuxtbaseAuth({ database })` 로 앱의 DB 연결을 쓰면 이 옵션은 앱이 직접 켭니다.

**배포 빌드**: libsql 네이티브 모듈은 빌드하는 컴퓨터의 OS 용만 들어갑니다 (`modules/libsql-native.ts`). 빌드한 곳과 같은 OS 에서 실행하세요.

### 화면 설정 · 개인 색

```vue
<GBlockAppearance :locale-flags="{ ko: '🇰🇷', en: '🇺🇸' }">
  <template #preview="{ color }">앱의 개인 색 미리보기</template>
  <template #extra><GBlockSettingRow label="앱 설정">…</GBlockSettingRow></template>
</GBlockAppearance>
```

- 행: 개인 색 (로그인 + `personalColor.enabled`), 테마 (시스템 · 라이트 · 다크), 언어 (2개 이상일 때). 고르면 바로 저장됩니다. 행을 끄려면 `:show="{ language: false }"`.
- props: `title`, `description`, `icon`, `tooltip`, `as`, `variant`, `actions`, `colorVariant` (`circle` | `card`), `ui` (섹션), `rowUi` (각 행).
- 개인 색 설정 (`app.config`):
  ```ts
  personalColor: {
    enabled: true,
    default: '#4f46e5',               // 고르지 않은 사용자의 색
    presets: [{ id: 'indigo', color: '#4f46e5' }, …]  // 이름: nuxtbase.appearance.colors.<id>
  }
  ```
  `app.config` 의 배열은 layer 값에 **이어 붙습니다** (Nuxt 의 `defuFn` 병합). 통째로 바꾸려면 함수로 줍니다: `presets: () => [{ id: 'teal', color: '#0d9488' }]` (함수는 layer 값을 받아 그 결과로 바뀜). `auth.providers` 도 같습니다.
- 저장: `user.color` (better-auth 추가 필드, `input: false` 라 가입 · 수정 요청으로는 못 바꿈). `PUT /api/nuxtbase/user/color { color: '#rrggbb' }`.
- `useUserColor()` → `color` (지금 색), `presetId` (프리셋에 없으면 `'custom'`), `presets`, `saving`, `setColor(idOrHex)` (실패하면 원래 색으로 돌아가고 오류를 던짐).
- 공용 함수 (app · server 자동 import): `isHexColor(value)`, `resolvePersonalColor([후보…], fallback)` → 처음 나오는 HEX(소문자).
- `GColorSwatchPicker`: 색 견본 라디오 (`v-model`, `items: { value, color, label }[]`, `variant`, `disabled`).

### 조직 · 멤버

`auth.organization.enabled: true` 면 better-auth `organization` 플러그인이 켜집니다.

```vue
<GBlockOrganization>
  <template #stats="{ organization, members }">활성 조직 카드에 앱 통계</template>
  <template #member-extra="{ member }">멤버 행 오른쪽에 앱 정보</template>
</GBlockOrganization>
```

- 화면: 받은 초대 (수락 · 거절), 활성 조직 (전환 · 만들기 · 나가기), 멤버 (역할 바꾸기 · 내보내기), 초대 보내기 · 취소.
- 역할: `owner` (모두) · `admin` (초대 · 멤버 내보내기) · `member` (보기만). owner 는 나가거나 내보낼 수 없습니다.
- 받은 초대는 **이메일 인증을 한 계정**에만 보입니다 (better-auth 보안 규칙: 남의 이메일로 가입해 초대를 가로채지 못하게). Google 계정은 인증된 상태입니다. 이메일 · 비밀번호 가입자도 받게 하려면 앱에서 `defineNuxtbaseAuth({ emailVerification: { sendVerificationEmail } })` 로 인증 메일을 보냅니다.
- 활성 조직에서 나가거나 내보내지면 남은 첫 조직으로 바뀝니다.
- 초대는 기본으로 메일을 보내지 않습니다. 초대받은 이메일로 로그인하면 "받은 초대" 에 나타납니다. 메일을 보내려면 `defineNuxtbaseAuth({ organization: { sendInvitationEmail: async ({ email, id, organization }) => { … } } })` 처럼 organization 플러그인 옵션을 넘깁니다.
- `autoPersonalOrg`: 처음 로그인할 때 조직이 하나도 없으면 개인 조직(`metadata.isDefault`)을 만들고 활성 조직으로 지정합니다. 같은 사용자는 항상 같은 id 라 두 번 만들어지지 않습니다.
- `useOrganization()` → `organizations`, `active`, `members`, `invitations` (보낸 대기 초대), `received` (받은 대기 초대), `myRole`, `canManage`, `canCreate`, `load()` (아직 읽지 않았을 때만), `refresh()`, `create()`, `setActive()`, `update()`, `invite()`, `accept()`, `reject()`, `cancel()`, `removeMember()`, `updateMemberRole()`, `leave()`. 동작이 끝나면 목록을 다시 읽습니다.
- 서버: `requireOrganizationMember(event, ['owner', 'admin'])` → `{ session, organizationId, role }` (활성 조직 없음 400, 권한 없음 403), `getOrganizationRole(userId, organizationId)`, `ensurePersonalOrganization(user)`.

### 컴포넌트 / layout / composable

layer 의 컴포넌트 위치:

- `app/components/app/App*.vue`: 화면 골격(header, footer, 패널, 사용자 메뉴, 액션 등). 이름은 파일 이름 그대로 `AppHeader`, `AppLeftPanel` …
- `app/components/g/G*.vue`: 회사 공통 UI 단독 컴포넌트 (`GIconText`, `GHint`, `GBadge`, `GTime`, `GLoading`, `GColorSwatchPicker`)
- `app/components/g/block/*.vue`: `G*` 를 조합한 컴포넌트 (`GBlockHintText`, `GBlockSectionHeader`, `GBlockSection`, `GBlockSettingRow`, `GBlockConfirm`, `GBlockAppearance`, `GBlockOrganization`). 폴더 이름이 이름 앞에 붙음 (Nuxt 기본 규칙)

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
pnpm db:push    # .env 의 DATABASE_URL DB 에 로그인 · 조직 테이블 생성 / 변경
```

layer 의 기본 메뉴(`app/data/menus/*.json`)는 비어 있습니다. 앱에서 같은 이름의 파일로 채웁니다.
