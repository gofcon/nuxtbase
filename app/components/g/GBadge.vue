<script setup lang="ts">
import type { BadgeProps } from '@nuxt/ui'
import type { GBadgeMap } from '../../utils/defineBadgeMap'

/**
 * 값에 따라 글자·색·아이콘이 정해지는 배지 (UBadge + 대응표)
 *   <GBadge :value="member.role" :map="roleBadges" />
 * - map 은 defineBadgeMap({ ... }) 으로 앱의 한 곳(utils 등)에 정의 → 색을 바꿀 때 표만 고침
 * - 표에 없는 값: neutral 색으로 값 그대로 표시 (새 값이 생겨도 화면이 깨지지 않음)
 * - value 가 null / undefined / '' 면 그리지 않음
 * - label / title 이 번역 키면 번역 (현재 언어 → 기본 언어 순)
 * - 우선순위: props(color, variant) > 표의 값 > 기본(neutral, subtle). class / ui 등 나머지는 UBadge 로 전달
 */
const props = withDefaults(defineProps<{
  /** 표에서 찾을 값 */
  value?: string | number | boolean | null
  /** 값 → 모양 대응표 */
  map?: GBadgeMap
  /** 표와 상관없이 이 색으로 */
  color?: BadgeProps['color']
  /** 표와 상관없이 이 모양으로 */
  variant?: BadgeProps['variant']
  size?: BadgeProps['size']
}>(), {
  value: undefined,
  map: () => ({}),
  size: 'sm'
})

const { t, te, fallbackLocale } = useI18n()

// 번역 키면 번역, 아니면 그대로 (useMenu 와 같은 규칙)
const translate = (text?: string) => {
  if (!text) return text
  const fallback = fallbackLocale.value
  return te(text) || (typeof fallback === 'string' && te(text, fallback)) ? t(text) : text
}

const visible = computed(() => props.value !== null && props.value !== undefined && props.value !== '')
const item = computed(() => (visible.value ? props.map[String(props.value)] : undefined) ?? {})
const label = computed(() => translate(item.value.label) ?? String(props.value))
const title = computed(() => translate(item.value.title))
</script>

<template>
  <UBadge
    v-if="visible"
    :label="label"
    :icon="item.icon"
    :color="color ?? item.color ?? 'neutral'"
    :variant="variant ?? item.variant ?? 'subtle'"
    :size="size"
    :title="title"
  />
</template>
