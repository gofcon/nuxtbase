<script setup lang="ts">
import type { RadioGroupItem } from '@nuxt/ui'
import type { GBlockSectionHeaderAction } from './SectionHeader.vue'

/**
 * 화면 설정: 개인 색 · 라이트/다크 · 언어 (고르면 바로 저장)
 *   <GBlockAppearance>
 *     <template #preview="{ color }"> 앱의 개인 색 미리보기 </template>
 *     <template #extra> 앱 전용 행 (GBlockSettingRow) </template>
 *   </GBlockAppearance>
 * - 개인 색: app.config personalColor.enabled 이고 로그인했을 때만. 서버 user.color 에 저장
 * - 언어: 언어가 2개 이상일 때만. cookie 에 저장 (다음 방문에도 유지)
 * - show: 행 끄기 (예: { language: false })
 */
const props = withDefaults(defineProps<{
  title?: string
  description?: string
  icon?: string
  /** 제목 옆 도움말 */
  tooltip?: string
  as?: string
  variant?: 'card' | 'plain'
  actions?: GBlockSectionHeaderAction[]
  show?: { color?: boolean, colorMode?: boolean, language?: boolean }
  /** 개인 색 견본 모양 */
  colorVariant?: 'circle' | 'card'
  /** 언어 이름 앞에 붙일 표시 (예: { ko: '🇰🇷', en: '🇺🇸' }) */
  localeFlags?: Record<string, string>
  ui?: Partial<Record<'root' | 'header' | 'body' | 'footer' | 'title' | 'icon' | 'description' | 'actions', string>>
  /** 각 행 (GBlockSettingRow) 의 ui */
  rowUi?: Partial<Record<'root' | 'text' | 'label' | 'icon' | 'description' | 'control', string>>
}>(), {
  title: undefined,
  description: undefined,
  icon: 'i-lucide-palette',
  tooltip: undefined,
  as: 'h2',
  variant: 'card',
  actions: undefined,
  show: () => ({}),
  colorVariant: 'circle',
  localeFlags: () => ({}),
  ui: undefined,
  rowUi: undefined
})

defineSlots<{
  /** 개인 색 행 아래 미리보기 */
  preview?: (props: { color: string }) => unknown
  /** 맨 아래에 앱 전용 행 */
  extra?: () => unknown
}>()

const { t, te, locale, locales, setLocale } = useI18n()
const colorMode = useColorMode()
const { personalColor } = useAppConfig()
const { loggedIn } = useAuth()
const userColor = useUserColor()
const notify = useNotify()

const showColor = computed(() => props.show.color !== false && personalColor.enabled && loggedIn.value)
const showColorMode = computed(() => props.show.colorMode !== false)
const showLanguage = computed(() => props.show.language !== false && locales.value.length > 1)

const optionRadioUi = {
  fieldset: 'flex flex-wrap gap-2',
  item: 'cursor-pointer px-3 py-2',
  container: 'sr-only',
  wrapper: 'flex w-auto flex-row items-center gap-1.5'
}

const colorItems = computed(() => userColor.presets.value.map(preset => ({
  value: preset.id,
  color: preset.color,
  label: te(`nuxtbase.appearance.colors.${preset.id}`) ? t(`nuxtbase.appearance.colors.${preset.id}`) : preset.id
})))

const selectedColor = computed({
  get: () => userColor.presetId.value,
  set: (id: string) => {
    userColor.setColor(id).catch(err => notify.fromError(err, t('nuxtbase.appearance.colorSaveFailed')))
  }
})

const colorModeItems = computed<RadioGroupItem[]>(() => [
  { value: 'system', label: t('nuxtbase.appearance.system'), icon: 'i-lucide-monitor' },
  { value: 'light', label: t('nuxtbase.appearance.light'), icon: 'i-lucide-sun' },
  { value: 'dark', label: t('nuxtbase.appearance.dark'), icon: 'i-lucide-moon' }
])

const selectedLocale = computed({
  get: () => locale.value,
  set: (code: string) => setLocale(code as typeof locale.value)
})

const localeItems = computed<RadioGroupItem[]>(() => locales.value.map((item) => {
  const flag = props.localeFlags[item.code]
  const name = item.name ?? item.code
  return { value: item.code, label: flag ? `${flag} ${name}` : name }
}))
</script>

<template>
  <GBlockSection
    :title="title ?? $t('nuxtbase.appearance.title')"
    :description="description"
    :icon="icon"
    :tooltip="tooltip"
    :as="as"
    :variant="variant"
    :actions="actions"
    divided
    :ui="ui"
  >
    <template v-if="showColor">
      <GBlockSettingRow
        :label="$t('nuxtbase.appearance.color')"
        :tooltip="$t('nuxtbase.appearance.colorHint')"
        icon="i-lucide-swatch-book"
        :ui="rowUi"
      >
        <GColorSwatchPicker
          v-model="selectedColor"
          :items="colorItems"
          :variant="colorVariant"
          :disabled="userColor.saving.value"
          :aria-label="$t('nuxtbase.appearance.color')"
        />
      </GBlockSettingRow>
      <div v-if="$slots.preview" class="pb-3">
        <slot name="preview" :color="userColor.color.value" />
      </div>
    </template>

    <GBlockSettingRow
      v-if="showColorMode"
      :label="$t('nuxtbase.appearance.colorMode')"
      icon="i-lucide-sun-moon"
      :ui="rowUi"
    >
      <ClientOnly>
        <URadioGroup
          v-model="colorMode.preference"
          :items="colorModeItems"
          variant="card"
          indicator="hidden"
          orientation="horizontal"
          color="primary"
          size="sm"
          :aria-label="$t('nuxtbase.appearance.colorMode')"
          :ui="optionRadioUi"
        />
        <template #fallback>
          <USkeleton class="h-9 w-64" />
        </template>
      </ClientOnly>
    </GBlockSettingRow>

    <GBlockSettingRow
      v-if="showLanguage"
      :label="$t('nuxtbase.appearance.language')"
      :tooltip="$t('nuxtbase.appearance.languageHint')"
      icon="i-lucide-languages"
      :ui="rowUi"
    >
      <URadioGroup
        v-model="selectedLocale"
        :items="localeItems"
        variant="card"
        indicator="hidden"
        orientation="horizontal"
        color="primary"
        size="sm"
        :aria-label="$t('nuxtbase.appearance.language')"
        :ui="optionRadioUi"
      />
    </GBlockSettingRow>

    <slot name="extra" />
  </GBlockSection>
</template>
