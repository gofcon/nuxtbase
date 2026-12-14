<script setup lang="ts">
import type { ButtonProps } from '@nuxt/ui'
import type { Component } from 'vue'
import { tv } from '#ui/utils/tv'

/** 오른쪽 버튼: Nuxt UI 버튼 props + aria-label (아이콘만 있는 버튼용) + tooltip (마우스를 올리면 나오는 설명) */
export type GSectionHeaderAction = ButtonProps & { 'aria-label'?: string, 'tooltip'?: string }

/**
 * 섹션 제목 줄: 아이콘 + 제목 (+ 설명) | 오른쪽 동작 버튼
 *   <GSectionHeader :title="$t('settings.title')" icon="i-lucide-palette"
 *     :actions="[{ label: $t('save'), icon: 'i-lucide-check', loading: saving, onClick: save }]" />
 * - actions: Nuxt UI 버튼 props 배열 (label, icon, color, variant, loading, onClick, to ...). 기본 size sm
 *   아이콘만 있는 버튼은 'aria-label' 을 함께 줌. tooltip 을 주면 마우스를 올릴 때 설명 (aria-label 이 없으면 tooltip 을 씀)
 * - tooltip: 제목 옆 도움말 아이콘 (ⓘ, GHint)
 * - #actions 슬롯: 버튼 외의 요소(검색창, 선택 상자 등). actions 버튼보다 앞(왼쪽)에 놓임
 * - #title / #description 슬롯: 글자 대신 다른 내용
 * - class 는 root, ui 로 부분별 클래스 (기본 클래스와 겹치면 넘긴 값이 이김)
 */
const props = withDefaults(defineProps<{
  /** 제목 글자 (#title 슬롯으로도 전달 가능) */
  title?: string
  /** 제목 아래 설명 (#description 슬롯으로도 전달 가능) */
  description?: string
  /** 제목 아이콘 (예: i-lucide-palette) */
  icon?: string
  /** 아이콘 추가 클래스 (기본 text-primary) */
  iconClass?: string
  /** 제목 태그 (기본 h2) */
  as?: string | Component
  /** 제목 옆 도움말 (ⓘ 아이콘에 마우스를 올리면 보임) */
  tooltip?: string
  /** 오른쪽 버튼들 */
  actions?: GSectionHeaderAction[]
  class?: unknown
  ui?: Partial<Record<'root' | 'heading' | 'title' | 'icon' | 'description' | 'actions', string>>
}>(), {
  as: 'h2'
})

const sectionHeader = tv({
  slots: {
    root: 'flex flex-wrap items-center justify-between gap-3',
    heading: 'min-w-0',
    title: 'flex text-lg font-bold text-highlighted gap-2',
    icon: 'text-primary',
    description: 'mt-1 text-sm text-muted',
    actions: 'flex flex-wrap items-center gap-2'
  }
})

// props.ui 와 이름이 겹치지 않게 styles
const styles = computed(() => sectionHeader())
</script>

<template>
  <div :class="styles.root({ class: [props.ui?.root, props.class] })">
    <div :class="styles.heading({ class: props.ui?.heading })">
      <div class="flex min-w-0 items-center gap-1.5">
        <GIconText
          :as="as"
          :icon="icon"
          :icon-class="styles.icon({ class: [props.ui?.icon, iconClass] })"
          :class="styles.title({ class: props.ui?.title })"
        >
          <slot name="title">
            {{ title }}
          </slot>
        </GIconText>
        <GHint v-if="tooltip" :text="tooltip" />
      </div>
      <p v-if="description || $slots.description" :class="styles.description({ class: props.ui?.description })">
        <slot name="description">
          {{ description }}
        </slot>
      </p>
    </div>

    <div v-if="actions?.length || $slots.actions" :class="styles.actions({ class: props.ui?.actions })">
      <slot name="actions" />
      <template v-for="({ tooltip: actionTooltip, ...action }, index) in actions" :key="index">
        <UTooltip v-if="actionTooltip" :text="actionTooltip">
          <UButton size="sm" :aria-label="actionTooltip" v-bind="action" />
        </UTooltip>
        <UButton v-else size="sm" v-bind="action" />
      </template>
    </div>
  </div>
</template>
