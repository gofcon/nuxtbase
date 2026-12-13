<script setup lang="ts">
import type { Component } from 'vue'
import { tv } from '#ui/utils/tv'

/**
 * 아이콘 + 글자 (제목, 라벨 등 글자만 있는 곳)
 *   <IconText as="h3" icon="i-lucide-align-left" icon-class="text-primary">목차</IconText>
 * - 아이콘 크기는 글자 크기를 따라감 (1.15em) → text-xs 든 text-lg 든 따로 지정 안 해도 맞음
 * - class / iconClass 는 기본 클래스와 겹치면 넘긴 값이 이김 (Nuxt UI 와 같은 tailwind-merge)
 * - 화면이 좁을 때 아이콘만: label-class="sr-only sm:not-sr-only" (글자는 화면에서만 숨고 스크린리더는 읽음)
 * - 아이콘만 쓸 때는 UIcon, 클릭하는 요소는 UButton, 상태 표시는 UBadge
 */
const props = withDefaults(defineProps<{
  /** 아이콘 이름 (예: i-lucide-map) */
  icon?: string
  /** 표시 글자 (기본 슬롯으로도 전달 가능) */
  label?: string
  /** 루트 태그나 컴포넌트 (기본 span → 버튼 / 링크 / 제목 안 어디든 넣을 수 있음) */
  as?: string | Component
  /** 아이콘 위치 */
  iconPosition?: 'left' | 'right'
  /** 아이콘 추가 클래스 (색상, 크기) */
  iconClass?: string
  /** 글자 추가 클래스 (예: 모바일에서 숨김 sr-only sm:not-sr-only) */
  labelClass?: string
  /** 긴 글자 말줄임 */
  truncate?: boolean
  class?: unknown
}>(), {
  as: 'span',
  iconPosition: 'left',
  truncate: true
})

const iconText = tv({
  slots: {
    base: 'inline-flex items-center gap-1.5',
    icon: 'size-[1.15em] shrink-0',
    label: ''
  },
  variants: {
    truncate: {
      // important: label-class 의 sm:not-sr-only 가 overflow / white-space 를 되돌려 말줄임이 풀리지 않게
      true: { base: 'min-w-0', label: 'truncate!' }
    }
  }
})

const ui = computed(() => iconText({ truncate: props.truncate }))
</script>

<template>
  <component
    :is="as"
    :class="ui.base({ class: props.class })"
  >
    <UIcon
      v-if="icon && iconPosition === 'left'"
      :name="icon"
      :class="ui.icon({ class: iconClass })"
    />
    <span :class="ui.label({ class: labelClass })">
      <slot>{{ label }}</slot>
    </span>
    <UIcon
      v-if="icon && iconPosition === 'right'"
      :name="icon"
      :class="ui.icon({ class: iconClass })"
    />
  </component>
</template>
