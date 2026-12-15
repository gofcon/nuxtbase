<script setup lang="ts">
import type { Component } from 'vue'
import type { GBlockSectionHeaderAction } from './SectionHeader.vue'
import { tv } from '#ui/utils/tv'

/**
 * 섹션: 제목 줄(GBlockSectionHeader) + 본문
 *   <GBlockSection :title="$t('settings.appearance')" icon="i-lucide-palette" divided>
 *     <GBlockSettingRow :label="..."><USwitch v-model="dark" /></GBlockSettingRow>
 *     <GBlockSettingRow :label="..."><USelect v-model="lang" :items="langs" /></GBlockSettingRow>
 *   </GBlockSection>
 * - variant: card (테두리 상자, 기본) / plain (테두리 없음, 섹션 안의 소제목 묶음 등)
 * - divided: 본문의 줄 사이에 구분선 (GBlockSettingRow 목록)
 * - title / description / icon / iconClass / as / actions 와 #title #description #actions 슬롯은 GBlockSectionHeader 와 같음
 * - #footer: 본문 아래 (저장 버튼, 안내 문구 등)
 * - ui: root / header / body / footer + 제목 줄 안쪽 title / icon / description / actions (GBlockSectionHeader 로 전달)
 *   예) :ui="{ title: 'text-xl' }" (기본 text-lg, as 가 h2 가 아니면 text-base)
 */
const props = withDefaults(defineProps<{
  title?: string
  description?: string
  icon?: string
  iconClass?: string
  /** 제목 태그 (기본 h2, 섹션 안의 소제목은 h3) */
  as?: string | Component
  /** 제목 옆 도움말 (ⓘ) */
  tooltip?: string
  actions?: GBlockSectionHeaderAction[]
  variant?: 'card' | 'plain'
  divided?: boolean
  class?: unknown
  ui?: Partial<Record<'root' | 'header' | 'body' | 'footer' | 'title' | 'icon' | 'description' | 'actions', string>>
}>(), {
  as: 'h2',
  variant: 'card'
})

const section = tv({
  slots: {
    root: '',
    header: '',
    body: '',
    footer: 'flex flex-wrap items-center justify-end gap-2'
  },
  variants: {
    variant: {
      card: {
        root: 'rounded-lg border border-default bg-default',
        header: 'border-b border-default px-4 py-3 sm:px-5',
        body: 'px-4 sm:px-5',
        footer: 'border-t border-default px-4 py-3 sm:px-5'
      },
      plain: {
        root: 'flex flex-col gap-3',
        header: '',
        body: '',
        footer: ''
      }
    },
    divided: {
      true: { body: 'divide-y divide-default' }
    }
  },
  compoundVariants: [
    // card 인데 구분선 없는 본문(일반 내용)은 위아래 여백
    { variant: 'card', divided: false, class: { body: 'py-4' } },
    // plain 안의 여러 묶음(h3 소제목 섹션 등)은 사이 간격
    { variant: 'plain', divided: false, class: { body: 'flex flex-col gap-4' } },
    // plain + divided: 제목 아래(첫 줄 위)에도 줄 사이 선과 같은 구분선
    { variant: 'plain', divided: true, class: { body: 'border-t border-default' } }
  ]
})

// props.ui 와 이름이 겹치지 않게 styles
const styles = computed(() => section({ variant: props.variant, divided: props.divided }))

// GBlockSectionHeader 로 넘기는 ui: 소제목(as 가 h2 가 아님)은 text-base, 그 위에 props.ui 의 제목 줄 항목
// (같은 요소의 클래스라 tailwind-merge 로 넘긴 값이 이김)
const headerUi = computed(() => ({
  title: [props.as === 'h2' ? undefined : 'text-base', props.ui?.title].filter(Boolean).join(' ') || undefined,
  icon: props.ui?.icon,
  description: props.ui?.description,
  actions: props.ui?.actions
}))
</script>

<template>
  <section :class="styles.root({ class: [props.ui?.root, props.class] })">
    <GBlockSectionHeader
      v-if="title || $slots.title"
      :title="title"
      :description="description"
      :icon="icon"
      :icon-class="iconClass"
      :as="as"
      :tooltip="tooltip"
      :actions="actions"
      :class="styles.header({ class: props.ui?.header })"
      :ui="headerUi"
    >
      <template v-if="$slots.title" #title>
        <slot name="title" />
      </template>
      <template v-if="$slots.description" #description>
        <slot name="description" />
      </template>
      <template v-if="$slots.actions" #actions>
        <slot name="actions" />
      </template>
    </GBlockSectionHeader>

    <div v-if="$slots.default" :class="styles.body({ class: props.ui?.body })">
      <slot />
    </div>

    <div v-if="$slots.footer" :class="styles.footer({ class: props.ui?.footer })">
      <slot name="footer" />
    </div>
  </section>
</template>
