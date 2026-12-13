<script setup lang="ts">
/**
 * footer
 * - 데스크톱(lg 이상): 저작권 footer
 * - 모바일(lg 미만, app.config header.mobileControlsInFooter): header 와 같은 gof 배경의 3단 바
 *   left 패널 / 메뉴 / 페이지 액션(#footer-actions) / right 패널 버튼을 같은 간격으로 (아이폰 하단 홈 막대 영역만큼 아래 여백)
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

// footer 로 온 페이지 액션(<AppActions>)은 다른 footer 버튼과 같은 ghost 모양으로
// - 페이지가 준 color / variant 를 덮음 (header 에서는 페이지가 준 모양 그대로)
// - [&_...] 는 요소 선택자가 붙어 UButton 의 클래스보다 우선함
const footerActionsGhost = [
  '[&_:is(button,a)]:rounded-full [&_:is(button,a)]:bg-transparent [&_:is(button,a)]:text-default',
  '[&_:is(button,a)]:ring-0 [&_:is(button,a)]:shadow-none',
  // 높이·최소 폭을 다른 footer 버튼(32px)에 맞춤
  '[&_:is(button,a)]:min-h-8 [&_:is(button,a)]:min-w-8 [&_:is(button,a)]:justify-center',
  '[&_:is(button,a):hover]:bg-elevated [&_:is(button,a):focus-visible]:bg-elevated'
]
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

    <!-- 모바일: left 패널 / 메뉴 / 페이지 액션 / right 패널 (모두 배경과 같은 ghost 버튼)
         - 1/4 | 1/2 | 1/4 로 나눔. left / right 칸은 버튼이 없어도 자리를 지켜 항상 같은 위치(1/8, 7/8)
         - 가운데 1/2 에 메뉴 + 페이지 액션을 같은 폭의 칸으로 나눠 놓음
           (메뉴만 → 화면 가운데, 메뉴 + 액션 1개 → 4개가 같은 간격)
         - #footer-actions 는 display: contents → 그 안의 버튼도 한 칸씩 차지 -->
    <footer
      v-if="controlsInFooter"
      class="gof-header border-t border-default bg-default px-2 py-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] lg:hidden"
      aria-label="모바일 패널 및 메뉴"
    >
      <div class="grid grid-cols-[1fr_2fr_1fr] items-center justify-items-center">
        <div class="flex justify-center">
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

        <div class="grid w-full auto-cols-fr grid-flow-col items-center justify-items-center">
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

          <!-- 페이지 액션 (<AppActions> 가 모바일에서 여기로 보냄) -->
          <div
            id="footer-actions"
            class="contents"
            :class="footerActionsGhost"
          />
        </div>

        <div class="flex justify-center">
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
