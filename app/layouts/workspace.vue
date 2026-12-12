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

// app.config 의 panels + cookie 의 마지막 크기/접힘 (usePanelSpecs)
const panels = usePanelSpecs()
const initialSizes = panelInitVars({ left: panels.left, right: panels.right, bottom: panels.bottom })

// bottom 패널이 있는 layout 표시 (Ctrl+J 단축키가 이 layout 에서만 동작)
bottomActive.value = panels.bottom.enabled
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
  panels: {
    left: panels.left.enabled ? { spec: panels.left, collapsed: leftCollapsed } : undefined
  }
})

useAppShell({ leftSplitterKey: () => outer.splitterKey.value })

const outerItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => outer.layoutReady.value ? undefined : cls
  return [
    ...(panels.left.enabled
      ? [{
          id: 'left',
          slot: 'left',
          sizeUnit: panels.left.sizeUnit,
          defaultSize: panels.left.initialSize,
          minSize: panels.left.minSize,
          maxSize: panels.left.maxSize,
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
  panels: {
    bottom: panels.bottom.enabled ? { spec: panels.bottom, collapsed: bottomCollapsed } : undefined
  }
})

const centerItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => center.layoutReady.value ? undefined : cls
  return [
    { id: 'top', slot: 'top', minSize: 20, class: pin(PANEL_PIN_CLASS.fill) },
    ...(panels.bottom.enabled
      ? [{
          id: 'bottom',
          slot: 'bottom',
          sizeUnit: panels.bottom.sizeUnit,
          defaultSize: panels.bottom.initialSize,
          minSize: panels.bottom.minSize,
          maxSize: panels.bottom.maxSize,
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
  panels: {
    right: panels.right.enabled ? { spec: panels.right, collapsed: rightCollapsed } : undefined
  }
})

const topItems = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => top.layoutReady.value ? undefined : cls
  return [
    { id: 'main', slot: 'main', minSize: 30, class: pin(PANEL_PIN_CLASS.fill) },
    ...(panels.right.enabled
      ? [{
          id: 'right',
          slot: 'right',
          sizeUnit: panels.right.sizeUnit,
          defaultSize: panels.right.initialSize,
          minSize: panels.right.minSize,
          maxSize: panels.right.maxSize,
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
  <div class="flex h-dvh flex-col">
    <AppHeader />

    <UMain
      class="flex min-h-0 flex-1"
      :style="initialSizes"
    >
      <!-- desktop: left | (main | right) / bottom -->
      <USplitter
        v-if="isDesktop"
        id="ws-outer"
        :key="outer.splitterKey.value"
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
              <AppLeftPanel />
            </slot>
          </div>
        </template>

        <template #center>
          <USplitter
            id="ws-center"
            :key="center.splitterKey.value"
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
                v-if="panels.bottom.enabled"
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
                :key="top.splitterKey.value"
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
                      <AppRightPanel />
                    </slot>
                  </div>
                </template>
              </USplitter>
            </template>

            <template #bottom>
              <div class="flex-1 overflow-y-auto bg-elevated/25">
                <slot name="bottom">
                  <AppBottomPanel />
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
    </UMain>

    <AppFooter />

    <USlideover
      v-if="!isDesktop && panels.left.enabled"
      v-model:open="leftOpen"
      side="left"
      title="Menu"
      :ui="{ content: 'max-w-xs' }"
    >
      <template #body>
        <slot name="left">
          <AppLeftPanel />
        </slot>
      </template>
    </USlideover>

    <USlideover
      v-if="!isDesktop && panels.right.enabled"
      v-model:open="rightOpen"
      side="right"
      title="Details"
      :ui="{ content: 'max-w-xs' }"
    >
      <template #body>
        <slot name="right">
          <AppRightPanel />
        </slot>
      </template>
    </USlideover>

    <USlideover
      v-if="!isDesktop && panels.bottom.enabled"
      v-model:open="bottomOpen"
      side="bottom"
      title="Output"
    >
      <template #body>
        <slot name="bottom">
          <AppBottomPanel />
        </slot>
      </template>
    </USlideover>
  </div>
</template>
