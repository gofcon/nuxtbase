<script setup lang="ts">
import type { SplitterItem } from '@nuxt/ui'

// default layout: left | main | right
const { isDesktop, leftCollapsed, rightCollapsed, leftOpen, rightOpen } = useAppPanels()

// 페이지별 패널 설정 (definePageMeta({ panels })): 끄기 / 내용
const page = usePagePanels()
const enabled = computed(() => ({ left: page.enabled('left'), right: page.enabled('right') }))

// app.config 의 panels + cookie 의 마지막 크기/접힘
// - 페이지 이동으로 켜진 패널이 바뀌면 splitter 를 다시 만들고, 그때의 크기/접힘으로 다시 계산
const appConfig = useAppConfig()
const cookie = usePanelCookie()
const currentSpecs = () => resolvePanelSpecs(appConfig.panels, cookie.value, {
  left: leftCollapsed.value,
  right: rightCollapsed.value
}, page.options())
const panels = shallowRef(currentSpecs())
const initialSizes = panelInitVars({ left: panels.value.left, right: panels.value.right })
const enabledKey = computed(() => `${+enabled.value.left}${+enabled.value.right}`)
// 화면 이동 시 다시 계산 (켜진 패널, 페이지 크기 설정, cookie 크기)
// - 켜진 패널이 바뀌면 splitter 를 다시 만들고(key), 아니면 useSplitterPanels 가 새 크기로 맞춤
const currentRoute = useRouter().currentRoute
watch(() => `${enabledKey.value}:${page.sizeKey()}:${currentRoute.value.path}`, () => {
  panels.value = currentSpecs()
}, { flush: 'sync' })

const splitter = useTemplateRef('splitter')

const group = useSplitterPanels({
  splitter,
  items: () => items.value,
  orientation: 'horizontal',
  panels: () => ({
    left: panels.value.left.enabled ? { spec: panels.value.left, collapsed: leftCollapsed } : undefined,
    right: panels.value.right.enabled ? { spec: panels.value.right, collapsed: rightCollapsed } : undefined
  })
})
const splitterKey = computed(() => `${group.splitterKey.value}-${enabledKey.value}`)

useAppShell({ leftSplitterKey: () => splitterKey.value })

// 패널 구성 (app.config 의 enabled + 페이지 설정으로 on/off). 측정 전에는 PANEL_PIN_CLASS 로 크기 고정
const items = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => group.layoutReady.value ? undefined : cls
  const { left, right } = panels.value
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
      <!-- desktop: left | main | right -->
      <USplitter
        v-if="isDesktop"
        id="app-splitter"
        :key="splitterKey"
        ref="splitter"
        :items="items"
        :hit-area-margins="{ coarse: 12, fine: 4 }"
        class="flex-1"
        :ui="{
          panel: 'min-w-0 overflow-hidden',
          handle: 'w-px bg-(--ui-border) transition-colors data-[state=drag]:bg-primary data-[state=hover]:bg-primary'
        }"
        @layout="group.onLayout"
        @dragging="group.onDragging"
        @collapse="group.onCollapse"
        @expand="group.onExpand"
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

      <!-- mobile: main 만 표시, left/right 는 slideover -->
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
  </div>
</template>
