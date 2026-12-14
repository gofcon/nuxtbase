<script setup lang="ts">
import { tv } from '#ui/utils/tv'

/**
 * 설정 한 줄: 이름 (+ 설명) | 오른쪽 컨트롤 (스위치, 선택 상자, 입력 등)
 *   <GSettingRow :label="$t('settings.darkMode')" :description="$t('settings.darkModeHelp')" for="dark-mode">
 *     <USwitch id="dark-mode" v-model="dark" />
 *   </GSettingRow>
 * - 컨트롤은 이름 오른쪽. 이름 칸(최소 12rem)과 컨트롤이 한 줄에 안 들어가면 컨트롤이 아래로 내려감
 *   (화면 폭이 아니라 실제 남는 자리로 판단 → 스위치처럼 작은 것은 모바일에서도 오른쪽, 넓은 선택 상자는 아래)
 * - stacked: 항상 아래 (넓은 입력, 여러 줄 입력 등)
 * - tooltip: 이름 옆 도움말 아이콘 (ⓘ, GHint). 길거나 꼭 알아야 하는 내용은 description 에
 * - for: 컨트롤의 id → 이름을 눌러도 컨트롤로 이동, 스크린리더가 이름을 컨트롤의 라벨로 읽음
 * - 여러 줄을 묶을 때는 GSection divided 안에 두면 줄 사이에 구분선
 */
const props = defineProps<{
  /** 이름 (#label 슬롯으로도 전달 가능) */
  label?: string
  /** 설명 (#description 슬롯으로도 전달 가능) */
  description?: string
  /** 이름 앞 아이콘 */
  icon?: string
  /** 이름 옆 도움말 (ⓘ 아이콘에 마우스를 올리면 보임) */
  tooltip?: string
  /** 컨트롤의 id (label 의 for) */
  for?: string
  /** 컨트롤을 항상 이름 아래에 (넓은 입력, 여러 줄 입력 등) */
  stacked?: boolean
  class?: unknown
  ui?: Partial<Record<'root' | 'text' | 'label' | 'icon' | 'description' | 'control', string>>
}>()

const settingRow = tv({
  slots: {
    // flex-wrap: 이름 칸의 기본 폭(basis-48 = 12rem) + 컨트롤이 넘치면 컨트롤이 다음 줄로
    root: 'flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3',
    text: 'min-w-0 flex-1 basis-48',
    label: 'flex text-sm font-medium text-highlighted gap-2',
    icon: 'text-muted',
    description: 'mt-0.5 text-sm text-muted',
    // max-w-full + flex-wrap: 컨트롤이 줄보다 넓으면 줄 안에서 감김 (가로 넘침 방지)
    control: 'flex max-w-full shrink-0 flex-wrap items-center gap-2'
  },
  variants: {
    stacked: {
      true: {
        text: 'basis-full',
        control: 'basis-full'
      }
    }
  }
})

// props.ui 와 이름이 겹치지 않게 styles
const styles = computed(() => settingRow({ stacked: props.stacked }))
</script>

<template>
  <div :class="styles.root({ class: [props.ui?.root, props.class] })">
    <div :class="styles.text({ class: props.ui?.text })">
      <!-- 도움말 버튼은 label 밖에 (label 안이면 누를 때 컨트롤까지 눌림) -->
      <div class="flex items-center gap-1.5">
        <GIconText
          :as="props.for ? 'label' : 'span'"
          :for="props.for"
          :icon="icon"
          :icon-class="styles.icon({ class: props.ui?.icon })"
          :truncate="false"
          :class="styles.label({ class: props.ui?.label })"
        >
          <slot name="label">
            {{ label }}
          </slot>
        </GIconText>
        <GHint v-if="tooltip" :text="tooltip" class="text-sm" />
      </div>
      <p v-if="description || $slots.description" :class="styles.description({ class: props.ui?.description })">
        <slot name="description">
          {{ description }}
        </slot>
      </p>
    </div>

    <div v-if="$slots.default" :class="styles.control({ class: props.ui?.control })">
      <slot />
    </div>
  </div>
</template>
