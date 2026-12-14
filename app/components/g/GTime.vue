<script setup lang="ts">
import type { DateInput } from '../../composables/useFormat'

/**
 * 날짜·시간 표시 (<time datetime> 태그, 화면 언어를 따름)
 *   <GTime :value="row.createdAt" />                 2026. 12. 14. 오후 3:20
 *   <GTime :value="row.createdAt" format="date" />   2026. 12. 14.
 *   <GTime :value="row.createdAt" relative />        3분 전 (1분마다 갱신)
 * - 마우스를 올리면 정확한 날짜·시각 (title)
 * - 형식을 바꾸려면 options: :options="{ dateStyle: 'long' }"
 * - 값이 비었거나 잘못되면 placeholder (기본 '-')
 * - SSR 은 서버 시간대·시각으로 그리고, 브라우저에서 사용자 기준으로 다시 맞춤 (차이 경고 없음)
 */
const props = withDefaults(defineProps<{
  value?: DateInput
  /** relative 가 아닐 때 형식 */
  format?: 'dateTime' | 'date' | 'time'
  /** "3분 전" 처럼 상대 시간 */
  relative?: boolean
  /** Intl.DateTimeFormat 옵션 (format 기본값에 덮어씀) */
  options?: Intl.DateTimeFormatOptions
  /** 값이 없을 때 표시 */
  placeholder?: string
}>(), {
  value: undefined,
  format: 'dateTime',
  options: undefined,
  placeholder: '-'
})

const f = useFormat()

// relative 는 1분마다 다시 계산 (브라우저에서만)
const now = ref(Date.now())
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = Date.now()
  if (props.relative) timer = setInterval(() => (now.value = Date.now()), 60_000)
})
onBeforeUnmount(() => clearInterval(timer))

const date = computed(() => f.toDate(props.value))
const text = computed(() => {
  if (!date.value) return props.placeholder
  return props.relative ? f.relative(date.value, now.value) : f[props.format](date.value, props.options)
})
const title = computed(() => (date.value ? f.dateTime(date.value, { dateStyle: 'full', timeStyle: 'medium' }) : undefined))
</script>

<template>
  <time
    :datetime="date?.toISOString()"
    :title="title"
    data-allow-mismatch
  >{{ text }}</time>
</template>
