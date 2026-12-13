<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const props = withDefaults(defineProps<{
  /** 없으면 app/data/menus/header.json 메뉴 사용 */
  items?: NavigationMenuItem[]
  /** left/right 패널 컨트롤러 표시. false 면 항상 숨김 (예: error 페이지) */
  controllers?: boolean
}>(), {
  items: undefined,
  controllers: true
})

const appConfig = useAppConfig()
// 메뉴 데이터: app/data/menus/header.json (useMenu)
const headerMenu = useMenu('header')
const items = computed(() => props.items ?? headerMenu.value)

// 모바일 메뉴 drawer: 하위 메뉴를 모두 펼친 상태로 (app.config header.mobileMenuExpanded)
// - 메뉴 데이터에서 defaultOpen: false 를 준 항목은 접힌 채로
// - drawer 는 닫히면 없어지므로 열 때마다 처음 상태(모두 펼침)로 시작
function expandAll(list: NavigationMenuItem[]): NavigationMenuItem[] {
  return list.map(item => item.children?.length
    ? { ...item, defaultOpen: item.defaultOpen ?? true, children: expandAll(item.children) }
    : item)
}
const drawerItems = computed(() => appConfig.header.mobileMenuExpanded ? expandAll(items.value) : items.value)

// 컨트롤러: 현재 페이지의 layout 이 패널 없는 layout(app.config header.noControllerLayouts)이면 숨김
// - header 는 app.vue 에 있으므로 layout 을 route meta 로 판단 (layout: false 도 패널 없음)
const route = useRoute()
const showControllers = computed(() => {
  if (!props.controllers) return false
  const layout = route.meta.layout
  if (layout === false) return false
  return !appConfig.header.noControllerLayouts.includes(String(layout ?? 'default'))
})

// 페이지가 패널을 끈 경우(definePageMeta({ panels: { left: false } }))도 컨트롤러 숨김
const page = usePagePanels()

const { isDesktop, leftBoundary, leftVisible, rightVisible, mobileMenuOpen, toggleLeft, toggleRight } = useAppPanels()

// 모바일 컨트롤을 footer 바로 옮기는 경우: header 의 메뉴 버튼과 패널 컨트롤러는 lg 이상에서만 표시
// - 메뉴 drawer 는 footer 의 메뉴 버튼이 엶 (mobileMenuOpen 공유)
const controlsInFooter = computed(() => appConfig.header.mobileControlsInFooter)
const controllerVisibility = computed(() => controlsInFooter.value ? 'hidden lg:inline-flex' : undefined)

// desktop 에서는 컨트롤러를 left 패널 경계선 위(header 세로 가운데)에 고정
// - x: left 패널 경계(leftBoundary) → header 와 main 이 모두 full width 라 x 좌표가 같음
// - 접혀도 leftWidth 는 마지막 펼친 폭을 유지 → 컨트롤러가 같은 자리에 머묾
// - 단, logo 오른쪽 끝보다 왼쪽으로, navigation menu 왼쪽 끝보다 오른쪽으로는 가지 않음 (controllerLeft)
const alignToBoundary = computed(() =>
  isDesktop.value && appConfig.header.fullWidth
)

// 컨트롤러가 움직일 수 있는 범위: logo 오른쪽 끝 ~ navigation menu 왼쪽 끝
// - minSize 를 아주 작게 하거나 드래그로 접어도 logo 를 넘지 않음
// - 창이 좁아져 가운데 정렬된 menu 가 왼쪽으로 와도 menu 를 넘지 않음
// 컨트롤러와 logo / navigation menu 사이 최소 간격(px). 눈에 보이는 내용 기준이라 양쪽 간격이 같음
const GAP = 16
const logoRef = useTemplateRef<{ $el: HTMLElement }>('logo')
const navRef = useTemplateRef<{ $el: Node }>('nav')
const controllerRef = useTemplateRef<{ $el: HTMLElement }>('controller')
const minLeft = ref(0)
const maxLeft = ref<number | null>(null)

// UNavigationMenu 의 $el 은 fragment 시작 주석 노드 → 그 뒤의 첫 요소(nav)를 사용
function navElement() {
  let node: Node | null | undefined = navRef.value?.$el
  while (node && !(node instanceof Element)) node = node.nextSibling
  return node ?? undefined
}

function updateRange() {
  const logo = logoRef.value?.$el
  const header = logo?.closest('header')
  if (!logo || !header) return
  const headerLeft = header.getBoundingClientRect().left
  // 버튼은 -translate-x-1/2 로 중심 정렬되므로 절반 폭만큼 안쪽으로
  const half = (controllerRef.value?.$el.getBoundingClientRect().width ?? 28) / 2
  minLeft.value = logo.getBoundingClientRect().right - headerLeft + GAP + half
  // 메뉴 항목은 안쪽 여백이 있으므로 첫 항목의 첫 내용(아이콘/텍스트) 위치를 기준으로
  const nav = navElement()
  const firstContent = nav?.querySelector('a, button')?.firstElementChild ?? nav
  maxLeft.value = firstContent ? firstContent.getBoundingClientRect().left - headerLeft - GAP - half : null
}

// header 폭/패딩(반응형), 사이트명 폰트 로딩, 메뉴 폭이 바뀌면 다시 계산
let rangeObserver: ResizeObserver | undefined
onMounted(() => {
  updateRange()
  rangeObserver = new ResizeObserver(updateRange)
  const logo = logoRef.value?.$el
  const nav = navElement()
  if (logo) rangeObserver.observe(logo)
  if (nav) rangeObserver.observe(nav)
  const header = logo?.closest('header')
  if (header) rangeObserver.observe(header)
})
onBeforeUnmount(() => rangeObserver?.disconnect())

// 경계선 위치를 [logo 끝, menu 시작] 범위로 제한 (SSR/측정 전에는 경계선 그대로)
// - 범위가 없을 만큼 좁으면 CSS clamp 규칙상 최소값(logo 옆)이 우선
const controllerLeft = computed(() => maxLeft.value == null
  ? `max(${minLeft.value}px, ${leftBoundary.value})`
  : `clamp(${minLeft.value}px, ${leftBoundary.value}, ${maxLeft.value}px)`
)
</script>

<template>
  <!-- gof-header: light/dark 공통 gof 배경 + 내부 토큰 재정의 (main.css) -->
  <UHeader
    v-model:open="mobileMenuOpen"
    mode="drawer"
    :toggle="controlsInFooter ? false : undefined"
    class="gof-header"
    :ui="{
      root: 'bg-default border-transparent backdrop-blur-none',
      container: appConfig.header.fullWidth ? 'max-w-none' : undefined
    }"
  >
    <template #left>
      <NuxtLink
        ref="logo"
        to="/"
        class="flex items-center gap-2 rounded-md outline-primary/50 focus-visible:outline-2"
      >
        <NuxtImg
          :src="appConfig.site.logo"
          :alt="appConfig.site.name"
          width="32"
          height="32"
          class="size-7 rounded-sm sm:size-8"
        />
        <!-- 작은 화면에서는 로고만 (사이트명 숨김) -->
        <span class="hidden text-lg font-bold text-highlighted sm:inline">{{ appConfig.site.name }}</span>
      </NuxtLink>

      <!-- left 패널 컨트롤러 (MyHeader #collapse 참조) -->
      <UTooltip
        v-if="showControllers && page.enabled('left')"
        :text="leftVisible ? 'Hide left panel' : 'Show left panel'"
        :kbds="['meta', 'B']"
      >
        <!-- MyHeader 형식: 액센트(primary) solid 배경 + 굵은 chevron (inline svg 라야 stroke 조절 가능) -->
        <UButton
          ref="controller"
          color="primary"
          variant="solid"
          size="sm"
          square
          class="rounded-full [--ui-primary:var(--ui-color-primary-600)]"
          :class="[controllerVisibility, alignToBoundary ? 'absolute top-1/2 z-10 -translate-1/2' : 'ms-2']"
          :style="alignToBoundary ? { left: controllerLeft } : undefined"
          :aria-label="leftVisible ? 'Hide left panel' : 'Show left panel'"
          :aria-expanded="leftVisible"
          @click="toggleLeft"
        >
          <Icon
            :name="leftVisible ? 'i-lucide-chevron-left' : 'i-lucide-chevron-right'"
            mode="svg"
            class="size-4 [&_path]:stroke-3 text-default"
          />
        </UButton>
      </UTooltip>

      <slot name="left" />
    </template>

    <!-- 팝업(viewport)은 gof-popup 으로 light/dark 별 색상 적용 -->
    <UNavigationMenu
      ref="nav"
      :items="items"
      variant="link"
      color="primary"
      content-orientation="vertical"
      highlight
      highlight-color="primary"
      :ui="{
        viewport: 'gof-popup',
        // hover/키보드 포커스: 기본(elevated 50%)보다 한 단계 진하게
        childLink: 'hover:before:bg-elevated focus-visible:before:bg-elevated'
      }"
    />

    <template #right>
      <!-- 특정 페이지에서만 넣는 항목: 페이지에서 <AppActions> 로 보냄 (또는 직접 Teleport, ClientOnly 필요)
           <AppActions><UButton label="저장" /></AppActions> (모바일은 footer 바로) -->
      <div
        id="header-actions"
        class="flex items-center gap-1.5 empty:hidden"
      />

      <!-- 앱 공통 항목: 앱에서 AppHeaderRight.vue 로 덮어씀 -->
      <AppHeaderRight />

      <slot name="right" />

      <UColorModeButton />

      <AppUserMenu />

      <!-- right 패널 컨트롤러: left 와 대칭 (header 오른쪽 끝) -->
      <UTooltip
        v-if="showControllers && page.enabled('right')"
        :text="rightVisible ? 'Hide right panel' : 'Show right panel'"
        :kbds="['meta', 'alt', 'B']"
      >
        <UButton
          color="neutral"
          variant="subtle"
          size="sm"
          square
          class="ms-1 rounded-full"
          :class="controllerVisibility"
          :aria-label="rightVisible ? 'Hide right panel' : 'Show right panel'"
          :aria-expanded="rightVisible"
          @click="toggleRight"
        >
          <Icon
            :name="rightVisible ? 'i-lucide-chevron-right' : 'i-lucide-chevron-left'"
            mode="svg"
            class="size-4 [&_path]:stroke-3"
          />
        </UButton>
      </UTooltip>
    </template>

    <!-- 모바일 drawer 는 body 로 teleport → 일반 light/dark 테마 -->
    <template #body>
      <UNavigationMenu
        :items="drawerItems"
        variant="link"
        color="primary"
        orientation="vertical"
        content-orientation="vertical"
        highlight
        highlight-color="primary"
        class="-mx-2.5"
      />
    </template>
  </UHeader>
</template>
