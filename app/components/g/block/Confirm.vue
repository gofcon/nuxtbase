<script setup lang="ts">
/**
 * 확인 창 (취소 / 확인). 보통 직접 쓰지 않고 useConfirm() 으로 엶
 *   const confirm = useConfirm()
 *   if (!await confirm({ title: '삭제할까요?', destructive: true })) return
 * - 확인: close(true), 취소·Esc·바깥 클릭: close(false) → useOverlay 의 결과로 전달
 * - onConfirm 을 주면 확인 버튼이 그 작업이 끝날 때까지 loading, 끝나면 닫힘
 *   (작업이 오류를 내면 창은 열린 채로 남음 → 오류 안내는 onConfirm 안에서)
 */
export interface GBlockConfirmProps {
  /** 제목 (예: 삭제할까요?) */
  title: string
  /** 설명 (여러 줄 가능) */
  description?: string
  /** 확인 버튼 글자 (기본: 확인) */
  confirmLabel?: string
  /** 취소 버튼 글자 (기본: 취소) */
  cancelLabel?: string
  /** 되돌릴 수 없는 작업: 빨간 아이콘 / 확인 버튼 */
  destructive?: boolean
  /**
   * 제목 아이콘 (기본: destructive 면 경고, 아니면 물음표). null 이면 없음
   * (false 가 아닌 null: 타입에 boolean 이 있으면 Vue 가 안 넘긴 값을 false 로 바꿔 버림)
   */
  icon?: string | null
  /** 확인 시 실행할 작업 (끝날 때까지 loading) */
  onConfirm?: () => unknown | Promise<unknown>
}

const props = defineProps<GBlockConfirmProps>()
const emit = defineEmits<{ close: [value: boolean] }>()

const loading = ref(false)

const iconName = computed(() => {
  if (props.icon === null) return undefined
  return props.icon ?? (props.destructive ? 'i-lucide-triangle-alert' : 'i-lucide-circle-help')
})

async function confirm() {
  if (props.onConfirm) {
    loading.value = true
    try {
      await props.onConfirm()
    } catch {
      return
    } finally {
      loading.value = false
    }
  }
  emit('close', true)
}
</script>

<template>
  <UModal
    :title="title"
    :description="description"
    :close="false"
    :dismissible="!loading"
    :ui="{ content: 'max-w-md', description: 'whitespace-pre-line', footer: 'justify-end' }"
  >
    <template #title>
      <GIconText
        :icon="iconName"
        :icon-class="destructive ? 'text-error' : 'text-primary'"
        :truncate="false"
        class="gap-2"
      >
        {{ title }}
      </GIconText>
    </template>

    <template #footer>
      <UButton
        :label="cancelLabel ?? $t('nuxtbase.confirm.cancel')"
        color="neutral"
        variant="ghost"
        :disabled="loading"
        @click="emit('close', false)"
      />
      <UButton
        :label="confirmLabel ?? $t('nuxtbase.confirm.ok')"
        :color="destructive ? 'error' : 'primary'"
        :loading="loading"
        @click="confirm"
      />
    </template>
  </UModal>
</template>
