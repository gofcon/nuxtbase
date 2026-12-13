<script setup lang="ts">
/**
 * footer
 * - 데스크톱(lg 이상): 저작권 footer
 * - 모바일(lg 미만, app.config header.mobileControlsInFooter): header 와 같은 gof 배경의 3단 바
 *   left 패널 / 메뉴 / right 패널 버튼 (아이폰 하단 홈 막대 영역만큼 아래 여백)
 */
const appConfig = useAppConfig()
const year = new Date().getFullYear()
const route = useRoute()

const controlsInFooter = computed(() => appConfig.header.mobileControlsInFooter)

// 패널 컨트롤러 표시 기준은 AppHeader 와 같음 (패널 없는 layout, 페이지가 끈 패널은 숨김)
const page = usePagePanels()
const hasPanels = computed(() => {
  const layout = route.meta.layout
  if (layout === false) return false
  return !appConfig.header.noControllerLayouts.includes(String(layout ?? 'default'))
})

const { leftVisible, rightVisible, mobileMenuOpen, toggleLeft, toggleRight, toggleMenu } = useAppPanels()
</script>

<template>
  <div>
    <UFooter
      :class="controlsInFooter ? 'hidden lg:block' : undefined"
      :ui="{ root: 'border-t border-default', container: 'py-4 lg:py-4' }"
    >
      <template #left>
        <p class="text-sm text-muted">
          © {{ year }} {{ appConfig.footer.copyright }}. All rights reserved.
        </p>
      </template>

      <template #right>
        <slot name="right" />
      </template>
    </UFooter>

    <!-- 모바일: left 패널 / 메뉴 / right 패널 (모두 배경과 같은 ghost 버튼) -->
    <footer
      v-if="controlsInFooter"
      class="gof-header border-t border-default bg-default px-4 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
      aria-label="모바일 패널 및 메뉴"
    >
      <div class="flex items-center justify-between gap-2">
        <div class="flex flex-1 justify-start">
          <UButton
            v-if="hasPanels && page.enabled('left')"
            color="neutral"
            variant="ghost"
            square
            class="rounded-full"
            :aria-label="leftVisible ? 'Hide left panel' : 'Show left panel'"
            :aria-expanded="leftVisible"
            @click="toggleLeft"
          >
            <Icon
              :name="leftVisible ? 'i-lucide-chevron-left' : 'i-lucide-chevron-right'"
              mode="svg"
              class="size-5 [&_path]:stroke-3"
            />
          </UButton>
        </div>

        <UButton
          color="neutral"
          variant="ghost"
          square
          class="rounded-full"
          :icon="mobileMenuOpen ? 'i-lucide-x' : 'i-lucide-menu'"
          :aria-label="mobileMenuOpen ? 'Close menu' : 'Open menu'"
          :aria-expanded="mobileMenuOpen"
          :ui="{ leadingIcon: 'size-5' }"
          @click="toggleMenu"
        />

        <div class="flex flex-1 justify-end">
          <UButton
            v-if="hasPanels && page.enabled('right')"
            color="neutral"
            variant="ghost"
            square
            class="rounded-full"
            :aria-label="rightVisible ? 'Hide right panel' : 'Show right panel'"
            :aria-expanded="rightVisible"
            @click="toggleRight"
          >
            <Icon
              :name="rightVisible ? 'i-lucide-chevron-right' : 'i-lucide-chevron-left'"
              mode="svg"
              class="size-5 [&_path]:stroke-3"
            />
          </UButton>
        </div>
      </div>
    </footer>
  </div>
</template>
