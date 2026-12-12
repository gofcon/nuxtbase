<script setup lang="ts">
import type { SplitterItem } from '@nuxt/ui'

// default layout: left | main | right
const { isDesktop, leftCollapsed, rightCollapsed, leftOpen, rightOpen } = useAppPanels()

// app.config 의 panels + cookie 의 마지막 크기/접힘 (usePanelSpecs)
const panels = usePanelSpecs()
const initialSizes = panelInitVars({ left: panels.left, right: panels.right })

const splitter = useTemplateRef('splitter')

const group = useSplitterPanels({
  splitter,
  items: () => items.value,
  orientation: 'horizontal',
  panels: {
    left: panels.left.enabled ? { spec: panels.left, collapsed: leftCollapsed } : undefined,
    right: panels.right.enabled ? { spec: panels.right, collapsed: rightCollapsed } : undefined
  }
})

useAppShell({ leftSplitterKey: () => group.splitterKey.value })

// 패널 구성 (app.config 의 enabled 로 on/off). 측정 전에는 PANEL_PIN_CLASS 로 크기 고정
const items = computed<SplitterItem[]>(() => {
  const pin = (cls: string) => group.layoutReady.value ? undefined : cls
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
</script>

<template>
  <div class="flex h-dvh flex-col">
    <AppHeader />

    <UMain
      class="flex min-h-0 flex-1"
      :style="initialSizes"
    >
      <!-- desktop: left | main | right -->
      <USplitter
        v-if="isDesktop"
        id="app-splitter"
        :key="group.splitterKey.value"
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
              <AppLeftPanel />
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
              <AppRightPanel />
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
  </div>
</template>
