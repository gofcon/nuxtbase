<script setup lang="ts">
import { tv } from '#ui/utils/tv'

/**
 * 로딩 표시 (도는 아이콘 + 문구)
 *   <GLoading v-if="pending" />                      영역 가운데 (목록·패널을 처음 불러올 때)
 *   <GLoading variant="inline" :label="$t('…')" />    글자 옆에 작게
 *   <div class="relative">
 *     …내용…
 *     <GLoading v-if="saving" variant="overlay" />    내용 위를 반투명하게 덮음 (부모에 relative 필요)
 *   </div>
 * - 아이콘은 Nuxt UI 의 로딩 아이콘 (appConfig.ui.icons.loading) → 앱 전체에서 같은 아이콘
 * - label 기본값 "불러오는 중…", label="" 이면 문구 없이 아이콘만 (스크린리더에는 기본 문구)
 * - delay(ms): 그 시간이 지나도 끝나지 않을 때만 보임 → 빨리 끝나는 요청에서 깜빡임 방지
 * - role="status" 로 스크린리더가 읽음
 */
const props = withDefaults(defineProps<{
  label?: string
  icon?: string
  variant?: 'block' | 'inline' | 'overlay'
  size?: 'sm' | 'md' | 'lg'
  /** 이 시간(ms) 뒤에 보임 */
  delay?: number
  class?: unknown
  ui?: { root?: string, icon?: string, label?: string }
}>(), {
  label: undefined,
  icon: undefined,
  variant: 'block',
  size: 'md',
  delay: 0,
  class: undefined,
  ui: undefined
})

const { t } = useI18n()
const appConfig = useAppConfig()

const loading = tv({
  slots: {
    root: 'flex items-center gap-2 text-muted',
    icon: 'shrink-0 animate-spin',
    label: 'text-sm'
  },
  variants: {
    variant: {
      block: { root: 'w-full flex-col justify-center py-10' },
      inline: { root: 'inline-flex' },
      overlay: { root: 'absolute inset-0 z-10 flex-col justify-center bg-default/75 backdrop-blur-[1px]' }
    },
    size: {
      sm: { icon: 'size-4', label: 'text-xs' },
      md: { icon: 'size-5' },
      lg: { icon: 'size-8', label: 'text-base' }
    }
  },
  compoundVariants: [
    // 가운데 표시는 같은 size 라도 아이콘을 한 단계 크게
    { variant: ['block', 'overlay'], size: 'md', class: { icon: 'size-6' } }
  ]
})

// props.ui 와 이름이 겹치지 않게 styles
const styles = computed(() => loading({ variant: props.variant, size: props.size }))

const text = computed(() => props.label ?? t('nuxtbase.loading.label'))

// delay 가 있으면 그 뒤에 보임 (SSR 에서는 delay 없을 때만 그림)
const visible = ref(props.delay <= 0)
let timer: ReturnType<typeof setTimeout> | undefined
onMounted(() => {
  if (!visible.value) timer = setTimeout(() => (visible.value = true), props.delay)
})
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div
    v-if="visible"
    role="status"
    aria-live="polite"
    :class="styles.root({ class: [props.ui?.root, props.class] })"
  >
    <UIcon :name="icon ?? appConfig.ui.icons.loading" :class="styles.icon({ class: props.ui?.icon })" aria-hidden="true" />
    <span v-if="text" :class="styles.label({ class: props.ui?.label })">{{ text }}</span>
    <span v-else class="sr-only">{{ t('nuxtbase.loading.label') }}</span>
  </div>
</template>
