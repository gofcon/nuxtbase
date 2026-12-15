<script setup lang="ts">
import type { Component } from 'vue'
import type { TooltipProps } from '@nuxt/ui'

/**
 * 아이콘 + 글자 (GIconText) + 도움말 ⓘ (GHint)
 *   <GBlockHintText as="h3" icon="i-lucide-cloud" :hint="$t('syncHelp')">{{ $t('sync') }}</GBlockHintText>
 *   <GBlockHintText as="label" for="dark" :hint="$t('darkHelp')">{{ $t('darkMode') }}</GBlockHintText>
 * - ⓘ 는 항상 as 태그 밖 → label 이어도 ⓘ 를 누를 때 컨트롤이 눌리지 않고, 제목에 도움말이 섞여 읽히지 않음
 * - class 는 바깥 묶음(span), 안쪽 글자에는 textClass / iconClass / labelClass
 * - 그 밖의 속성(for 등)은 안쪽 GIconText 로 전달
 * - hint 가 없으면 GIconText 와 같음 (바깥 span 만 하나 더)
 * - ⓘ 크기는 바깥 글자 크기를 따라감 → 안쪽 글자와 크기가 다르면 hintClass 로 맞춤 (예: text-sm)
 */
defineOptions({ inheritAttrs: false })

const props = withDefaults(defineProps<{
  icon?: string
  label?: string
  /** 안쪽 글자 태그 (h2, label, span ...) */
  as?: string | Component
  iconPosition?: 'left' | 'right'
  iconClass?: string
  labelClass?: string
  /** 안쪽 GIconText 의 class (글자 크기, 굵기 등) */
  textClass?: unknown
  truncate?: boolean
  /** 도움말 (ⓘ 에 마우스를 올리면 보임) */
  hint?: string
  /** GHint 의 tooltip 옵션 (위치, ui 등) */
  hintTooltip?: Omit<TooltipProps, 'text'>
  hintClass?: unknown
  class?: unknown
}>(), {
  icon: undefined,
  label: undefined,
  as: 'span',
  iconPosition: 'left',
  iconClass: undefined,
  labelClass: undefined,
  textClass: undefined,
  truncate: true,
  hint: undefined,
  hintTooltip: undefined,
  hintClass: undefined,
  class: undefined
})
</script>

<template>
  <span :class="['flex min-w-0 items-center gap-1.5', props.class]">
    <GIconText
      v-bind="$attrs"
      :as="as"
      :icon="icon"
      :label="label"
      :icon-position="iconPosition"
      :icon-class="iconClass"
      :label-class="labelClass"
      :truncate="truncate"
      :class="textClass"
    >
      <slot>{{ label }}</slot>
    </GIconText>
    <GHint
      v-if="hint"
      :text="hint"
      :tooltip="hintTooltip"
      :class="hintClass"
    />
  </span>
</template>
