<script setup lang="ts">
import type { TooltipProps } from '@nuxt/ui'

/**
 * 도움말 아이콘 (ⓘ) + 툴팁
 *   <GHint :text="$t('settings.syncHelp')" />
 * - 글자 옆에 붙일 때는 GBlockHintText (GBlockSectionHeader / GBlockSection / GBlockSettingRow 의 tooltip 도 이것을 씀)
 * - UButton(link) 이라 키보드(Tab)로 가도 툴팁이 열리고, 스크린리더는 text 를 읽음
 * - 아이콘 크기는 주변 글자 크기를 따라감 (0.9em)
 * - 툴팁 기본 모양: 진한 배경, 최대 20rem, 여러 줄(단어 단위 줄바꿈)
 *   한 곳만 바꾸려면 :tooltip="{ ui: { content: 'bg-primary' } }" → 기본값 뒤에 붙어 겹치는 클래스만 바뀜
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

// 도움말 툴팁 기본 모양 (Nuxt UI 기본은 한 줄용: h-6 + truncate)
const defaultUi = {
  content: 'bg-inverted text-inverted px-3 py-2 h-auto max-w-xs',
  text: 'whitespace-normal break-keep text-pretty wrap-break-word leading-relaxed'
}

type TooltipUi = NonNullable<TooltipProps['ui']>
type SlotValue = TooltipUi['content']

// 기본값 + 넘긴 값 (Nuxt UI 가 tailwind-merge 로 정리 → 겹치면 넘긴 값이 이김)
// 넘긴 값이 함수(Nuxt UI 의 defaults => 클래스, 기본 클래스 치환)면 Nuxt UI 기본에 이 기본값까지 더해 넘김
const mergeSlot = (base: string, value: SlotValue): SlotValue => {
  if (!value) return base
  if (typeof value === 'function') return (defaults: string) => value(`${defaults} ${base}`)
  return [base, value]
}

// tooltip.ui 를 항목별로 기본값과 합침 (템플릿에서 :ui 가 v-bind="tooltip" 뒤에 있어 tooltip.ui 를 대신함)
const tooltipUi = computed<TooltipUi>(() => {
  const ui = props.tooltip?.ui
  return {
    ...ui,
    content: mergeSlot(defaultUi.content, ui?.content),
    text: mergeSlot(defaultUi.text, ui?.text)
  }
})
</script>

<template>
  <UTooltip :text="text" v-bind="tooltip" :ui="tooltipUi">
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
