<script setup lang="ts">
import type { TooltipProps } from '@nuxt/ui'

/**
 * 도움말 아이콘 (ⓘ) + 툴팁
 *   <GHint :text="$t('settings.syncHelp')" />
 * - GSectionHeader / GSection / GSettingRow 의 tooltip prop 이 이것을 씀 (제목·이름 옆에 붙음)
 * - UButton(link) 이라 키보드(Tab)로 가도 툴팁이 열리고, 스크린리더는 text 를 읽음
 * - 아이콘 크기는 주변 글자 크기를 따라감 (0.9em)
 * - 터치 화면은 마우스를 올릴 수 없어서 툴팁이 잘 열리지 않음 → 꼭 알아야 하는 내용은 description 에
 */
const props = withDefaults(defineProps<{
  text: string
  icon?: string
  /** UTooltip 옵션 (content 위치 등) */
  tooltip?: Omit<TooltipProps, 'text'>
  class?: unknown
}>(), {
  icon: 'i-lucide-info',
  tooltip: undefined,
  class: undefined
})
</script>

<template>
  <UTooltip :text="text" v-bind="tooltip">
    <!-- Nuxt UI 버튼 (link 모양): 글자 크기를 주변에서 물려받아(UButton 의 text-sm 대신) 아이콘이 0.9em, 여백 없음 -->
    <UButton
      :icon="icon"
      :aria-label="text"
      color="neutral"
      variant="link"
      square
      :class="['cursor-help p-0 text-[length:inherit] text-dimmed', props.class]"
      :ui="{ leadingIcon: 'size-[0.9em]' }"
    />
  </UTooltip>
</template>
