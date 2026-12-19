<script setup lang="ts">
/**
 * 색 견본 고르기 (URadioGroup 기반, 키보드 · 스크린리더 지원)
 *   <GColorSwatchPicker v-model="id" :items="[{ value: 'indigo', color: '#4f46e5', label: '남색' }]" />
 * - variant: circle (원만, 이름은 tooltip, 기본) | card (원 + 이름 카드)
 */
export interface GColorSwatchItem {
  value: string
  color: string
  label: string
}

const modelValue = defineModel<string>({ required: true })

const props = withDefaults(defineProps<{
  items: GColorSwatchItem[]
  variant?: 'circle' | 'card'
  disabled?: boolean
  ariaLabel?: string
}>(), {
  variant: 'circle',
  disabled: false,
  ariaLabel: undefined
})

const radioUi = computed(() =>
  props.variant === 'card'
    ? {
        fieldset: 'grid grid-cols-[repeat(auto-fill,minmax(5rem,1fr))] gap-2',
        item: 'cursor-pointer justify-center rounded-lg p-2.5',
        container: 'sr-only',
        wrapper: 'flex w-full flex-col items-center text-center',
        label: 'flex cursor-pointer flex-col items-center gap-1'
      }
    : {
        fieldset: 'flex flex-wrap items-center gap-2',
        item: 'items-center',
        container: 'sr-only',
        wrapper: 'w-auto',
        label: 'inline-flex cursor-pointer items-center'
      }
)
</script>

<template>
  <URadioGroup
    v-model="modelValue"
    :items="items"
    :variant="variant === 'card' ? 'card' : 'list'"
    :disabled="disabled"
    indicator="hidden"
    orientation="horizontal"
    color="neutral"
    size="sm"
    :aria-label="ariaLabel"
    :ui="radioUi"
  >
    <template #label="{ item }">
      <template v-if="variant === 'card'">
        <span
          class="inline-flex size-7 items-center justify-center rounded-full text-white shadow-xs"
          :style="{ backgroundColor: item.color }"
        >
          <UIcon
            v-if="modelValue === item.value"
            name="i-lucide-check"
            class="size-3.5 stroke-3"
          />
        </span>
        <span class="text-xs font-medium text-default">{{ item.label }}</span>
      </template>

      <UTooltip v-else :text="item.label">
        <span
          :style="{ backgroundColor: item.color }"
          :class="[
            'inline-flex size-6 items-center justify-center rounded-full text-white transition-transform',
            modelValue === item.value
              ? 'scale-110 ring-2 ring-accented ring-offset-2 ring-offset-(--ui-bg)'
              : 'opacity-80 hover:scale-105 hover:opacity-100'
          ]"
        >
          <UIcon
            v-if="modelValue === item.value"
            name="i-lucide-check"
            class="size-3 stroke-3"
          />
        </span>
      </UTooltip>
    </template>
  </URadioGroup>
</template>
