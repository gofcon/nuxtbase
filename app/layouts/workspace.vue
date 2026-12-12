<script setup lang="ts">
import type { SplitterItem } from '@nuxt/ui'

/*
 * workspace layout: 중첩 splitter
 *
 *   ┌──────┬─────────────────────┐
 *   │      │  main     │  right  │  ← top    (가로: main | right)
 *   │ left ├─────────────────────┤
 *   │      │  bottom             │  ← bottom (세로: top / bottom)
 *   └──────┴─────────────────────┘
 *     outer (가로: left | center)
 *
 * 사용: 페이지에서 definePageMeta({ layout: 'workspace' })
 * 슬롯: default(main), left, right, bottom
 */
const {
  isDesktop, leftCollapsed, rightCollapsed, bottomCollapsed,
  leftOpen, rightOpen, bottomOpen, bottomActive, bottomVisible, toggleBottom
} = useAppPanels()

// 페이지별 패널 설정 (definePageMeta({ panels })): 끄기 / 내용
const page = usePagePanels()
const enabled = computed(() => ({
  left: page.enabled('left'),
  right: page.enabled('right'),
  bottom: page.enabled('bottom')
}))

// app.config 의 panels + cookie 의 마지막 크기/접힘
// - 페이지 이동으로 켜진 패널이 바뀌면 해당 splitter 를 다시 만들고, 그때의 크기/접힘으로 다시 계산
const appConfig = useAppConfig()
const cookie = usePanelCookie()
const currentSpecs = () => resolvePanelSpecs(appConfig.panels, cookie.value, {
  left: leftCollapsed.value,
  right: rightCollapsed.value,
  bottom: bottomCollapsed.value
}, page.options())
const panels = shallowRef(currentSpecs())
const initialSizes = panelInitVars({ left: panels.value.left, right: panels.value.right, bottom: panels.value.bottom })
const enabledKey = computed(() => `${+enabled.value.left}${+enabled.value.right}${+enabled.value.bottom}`)
// 화면 이동 시 다시 계산 (켜진 패널, 페이지 크기 설정, cookie 크기)
// - 켜진 패널이 바뀌면 splitter 를 다시 만들고(key), 아니면 useSplitterPanels 가 새 크기로 맞춤
const currentRoute = useRouter().currentRoute
watch(() => `${enabledKey.value}:${page.sizeKey()}:${currentRoute.value.path}`, () => {
  panels.value = currentSpecs()
}, { flush: 'sync' })

// bottom 패널이 있는지 표시 (Ctrl+J 단축키가 bottom 이 있을 때만 동작)
watchEffect(() => {
  bottomActive.value = enabled.value.bottom
})
onBeforeUnmount(() => {
  bottomActive.value = false
})

const outerRef = useTemplateRef('outer')
const centerRef = useTemplateRef('center')
const topRef = useTemplateRef('top')

// ---- outer: left | center ----
const outer = useSplitterPanels({
  splitter: outerRef,
  items: () => outerItems.value,
  orientation: 'horizontal',
  panels: () => ({
    left: panels.value.left.enabled ? { spec: panels.value.left, collapsed: leftCollapsed } : undefined
  })
})
const outerKey = computed(() => `${outer.splitterKey.value}-${+enabled.value.left}`)

useAppShell({ leftSplitterKey: () => outerKey.value })

const outerItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => outer.layoutReady.value ? undefined : cls
  const { left } = panels.value
  return [
    ...(enabled.value.left
      ? [{
          id: 'left',
          slot: 'left',
          sizeUnit: left.sizeUnit,
          defaultSize: left.initialSize,
          minSize: left.minSize,
          maxSize: left.maxSize,
          collapsible: true,
          collapsedSize: 0,
          class: pin(PANEL_PIN_CLASS.left)
        }]
      : []),
    { id: 'center', slot: 'center', minSize: 30, class: pin(PANEL_PIN_CLASS.fill) }
  ]
})

// ---- center: top / bottom ----
const center = useSplitterPanels({
  splitter: centerRef,
  items: () => centerItems.value,
  orientation: 'vertical',
  panels: () => ({
    bottom: panels.value.bottom.enabled ? { spec: panels.value.bottom, collapsed: bottomCollapsed } : undefined
  })
})
const centerKey = computed(() => `${center.splitterKey.value}-${+enabled.value.bottom}`)

const centerItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => center.layoutReady.value ? undefined : cls
  const { bottom } = panels.value
  return [
    { id: 'top', slot: 'top', minSize: 20, class: pin(PANEL_PIN_CLASS.fill) },
    ...(enabled.value.bottom
      ? [{
          id: 'bottom',
          slot: 'bottom',
          sizeUnit: bottom.sizeUnit,
          defaultSize: bottom.initialSize,
          minSize: bottom.minSize,
          maxSize: bottom.maxSize,
          collapsible: true,
          collapsedSize: 0,
          class: pin(PANEL_PIN_CLASS.bottom)
        }]
      : [])
  ]
})

// ---- top: main | right ----
const top = useSplitterPanels({
  splitter: topRef,
  items: () => topItems.value,
  orientation: 'horizontal',
  panels: () => ({
    right: panels.value.right.enabled ? { spec: panels.value.right, collapsed: rightCollapsed } : undefined
  })
})
const topKey = computed(() => `${top.splitterKey.value}-${+enabled.value.right}`)

const topItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => top.layoutReady.value ? undefined : cls
  const { right } = panels.value
  return [
    { id: 'main', slot: 'main', minSize: 30, class: pin(PANEL_PIN_CLASS.fill) },
    ...(enabled.value.right
      ? [{
          id: 'right',
          slot: 'right',
          sizeUnit: right.sizeUnit,
          defaultSize: right.initialSize,
          minSize: right.minSize,
          maxSize: right.maxSize,
          collapsible: true,
          collapsedSize: 0,
          class: pin(PANEL_PIN_CLASS.right)
        }]
      : [])
  ]
})

const handleX = 'w-px bg-(--ui-border) transition-colors data-[state=drag]:bg-primary data-[state=hover]:bg-primary'
const handleY = 'h-px bg-(--ui-border) transition-colors data-[state=drag]:bg-primary data-[state=hover]:bg-primary'
</script>

<template>
  <div
    data-app-fixed
    class="flex min-h-0 flex-1 flex-col"
  >
    <!-- header / footer 는 app.vue. data-app-fixed: app.vue 가 화면 높이에 고정 -->
    <div
      class="flex min-h-0 flex-1"
      :style="initialSizes"
    >
      <!-- desktop: left | (main | right) / bottom -->
      <USplitter
        v-if="isDesktop"
        id="ws-outer"
        :key="outerKey"
        ref="outer"
        :items="outerItems"
        :hit-area-margins="{ coarse: 12, fine: 4 }"
        class="flex-1"
        :ui="{ panel: 'min-w-0 overflow-hidden', handle: handleX }"
        @layout="outer.onLayout"
        @dragging="outer.onDragging"
        @collapse="outer.onCollapse"
        @expand="outer.onExpand"
      >
        <template #left>
          <div class="flex-1 overflow-y-auto bg-elevated/25">
            <slot name="left">
              <component
                :is="page.component('left')"
                v-if="page.component('left')"
              />
              <AppLeftPanel v-else />
            </slot>
          </div>
        </template>

        <template #center>
          <USplitter
            id="ws-center"
            :key="centerKey"
            ref="center"
            orientation="vertical"
            :items="centerItems"
            :hit-area-margins="{ coarse: 12, fine: 4 }"
            class="flex-1"
            :ui="{ panel: 'min-h-0 overflow-hidden', handle: handleY }"
            @layout="center.onLayout"
            @dragging="center.onDragging"
            @collapse="center.onCollapse"
            @expand="center.onExpand"
          >
            <!--
              bottom 경계선 grip (header 컨트롤러 대신)
              - 드래그: 크기 조절 / 더블클릭: 접기·펼치기 / 단축키 Ctrl+J
              - 접힌 상태에서는 경계선이 맨 아래에 붙으므로 grip 을 선 위로 올리고 chevron-up 으로 표시
            -->
            <template #resize-handle>
              <div
                v-if="enabled.bottom"
                class="absolute left-1/2 z-10 flex h-4 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-default text-dimmed ring ring-default transition-colors group-data-[state=drag]:text-primary group-data-[state=drag]:ring-primary group-data-[state=hover]:text-primary group-data-[state=hover]:ring-primary"
                :class="bottomVisible ? 'top-1/2 -translate-y-1/2' : 'bottom-0'"
                :title="bottomVisible ? '드래그: 크기 조절 · 더블클릭: 접기 (Ctrl+J)' : '더블클릭: 펼치기 (Ctrl+J)'"
                @dblclick="toggleBottom"
              >
                <UIcon
                  :name="bottomVisible ? 'i-lucide-grip-horizontal' : 'i-lucide-chevron-up'"
                  class="size-3.5"
                />
              </div>
            </template>

            <template #top>
              <USplitter
                id="ws-top"
                :key="topKey"
                ref="top"
                :items="topItems"
                :hit-area-margins="{ coarse: 12, fine: 4 }"
                class="flex-1"
                :ui="{ panel: 'min-w-0 overflow-hidden', handle: handleX }"
                @layout="top.onLayout"
                @dragging="top.onDragging"
                @collapse="top.onCollapse"
                @expand="top.onExpand"
              >
                <template #main>
                  <div class="flex-1 overflow-y-auto">
                    <slot />
                  </div>
                </template>

                <template #right>
                  <div class="flex-1 overflow-y-auto bg-elevated/25">
                    <slot name="right">
                      <component
                        :is="page.component('right')"
                        v-if="page.component('right')"
                      />
                      <AppRightPanel v-else />
                    </slot>
                  </div>
                </template>
              </USplitter>
            </template>

            <template #bottom>
              <div class="flex-1 overflow-y-auto bg-elevated/25">
                <slot name="bottom">
                  <component
                    :is="page.component('bottom')"
                    v-if="page.component('bottom')"
                  />
                  <AppBottomPanel v-else />
                </slot>
              </div>
            </template>
          </USplitter>
        </template>
      </USplitter>

      <!-- mobile: main 만 표시, left/right/bottom 은 slideover -->
      <div
        v-else
        class="flex-1 overflow-y-auto"
      >
        <slot />
      </div>
    </div>

    <USlideover
      v-if="!isDesktop && enabled.left"
      v-model:open="leftOpen"
      side="left"
      title="Menu"
      :ui="{ content: 'max-w-xs' }"
    >
      <template #body>
        <slot name="left">
          <component
            :is="page.component('left')"
            v-if="page.component('left')"
          />
          <AppLeftPanel v-else />
        </slot>
      </template>
    </USlideover>

    <USlideover
      v-if="!isDesktop && enabled.right"
      v-model:open="rightOpen"
      side="right"
      title="Details"
      :ui="{ content: 'max-w-xs' }"
    >
      <template #body>
        <slot name="right">
          <component
            :is="page.component('right')"
            v-if="page.component('right')"
          />
          <AppRightPanel v-else />
        </slot>
      </template>
    </USlideover>

    <USlideover
      v-if="!isDesktop && enabled.bottom"
      v-model:open="bottomOpen"
      side="bottom"
      title="Output"
    >
      <template #body>
        <slot name="bottom">
          <component
            :is="page.component('bottom')"
            v-if="page.component('bottom')"
          />
          <AppBottomPanel v-else />
        </slot>
      </template>
    </USlideover>
  </div>
</template>
