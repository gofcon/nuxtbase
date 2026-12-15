<script setup lang="ts">
// 데모: layer 의 범용 컴포넌트 (GBlockSectionHeader, GBlockConfirm + useConfirm)
definePageMeta({
  panels: { right: false }
})

const { t } = useI18n()
const notify = useNotify()

const saving = ref(false)
async function save() {
  saving.value = true
  await new Promise(resolve => setTimeout(resolve, 1200))
  saving.value = false
  notify.success(t('demo.section.saved'))
}

const search = ref('')

// 확인 창: await 로 true / false 를 받음
const confirm = useConfirm()
const confirmResult = ref<boolean>()

async function confirmBasic() {
  confirmResult.value = await confirm({
    title: t('demo.confirm.basicTitle'),
    description: t('demo.confirm.basicMessage')
  })
}

async function confirmDelete() {
  confirmResult.value = await confirm({
    title: t('demo.confirm.deleteTitle', { name: 'report.pdf' }),
    description: t('demo.confirm.deleteMessage'),
    confirmLabel: t('demo.confirm.deleteLabel'),
    destructive: true
  })
}

const deleting = ref(false)

async function confirmDelete2() {
  const ok = await confirm({ title: 'aaa', destructive: true })
  if (!ok) return
  deleting.value = true // 창은 이미 닫힘 → 화면 버튼에 진행 표시
  await new Promise(r => setTimeout(r, 1200)) // 실제 작업 자리 (예: $api DELETE)
  deleting.value = false
  notify.success(t('demo.confirm.deleted'))
}

// onConfirm: 작업이 끝날 때까지 확인 버튼 loading, 끝나면 닫힘
async function confirmAsync() {
  confirmResult.value = await confirm({
    title: t('demo.confirm.asyncTitle'),
    description: t('demo.confirm.asyncMessage'),
    icon: 'i-lucide-refresh-cw',
    onConfirm: async () => {
      await new Promise(resolve => setTimeout(resolve, 1500))
      notify.success(t('demo.confirm.done'))
    }
  })
}

// 알림: 종류별 색·아이콘은 useNotify 가 정함
const { $api } = useNuxtApp()
function notifyFromError() {
  notify.fromError(new Error('Disk quota exceeded'))
}
async function notifyApiError() {
  // 없는 주소 → $api 가 스스로 오류 알림 (useNotify.error)
  await $api('/api/__no_such_api__').catch(() => {})
}

// 설정 화면 (GBlockSection + GBlockSettingRow)
const colorMode = useColorMode()
const dark = computed({
  get: () => colorMode.value === 'dark',
  set: (value: boolean) => { colorMode.preference = value ? 'dark' : 'light' }
})
const { locale, locales, setLocale } = useI18n()
const languageItems = computed(() => locales.value.map(item => ({ label: item.name ?? item.code, value: item.code })))
const density = ref('comfortable')
const nickname = ref('')
const emailOn = ref(true)
const pushOn = ref(false)
const weeklyOn = ref(true)

// 배지 (GBadge): 대응표는 utils/demoBadges.ts
const members = [
  { name: 'Kim', role: 'owner', status: 'running' },
  { name: 'Lee', role: 'admin', status: 'done' },
  { name: 'Park', role: 'member', status: 'failed' },
  { name: 'Choi', role: 'guest', status: 'paused' }
]

// 날짜·숫자 (GTime, useFormat)
const format = useFormat()
const sampleDate = new Date('2026-12-14T15:20:00+09:00')
const recentTimes = [30, 5 * 60, 3 * 3600, 26 * 3600, 9 * 86400, 70 * 86400].map(s => Date.now() - s * 1000)

// 로딩 (GLoading)
const overlaySaving = ref(false)
const saveWithOverlay = async () => {
  overlaySaving.value = true
  await new Promise(resolve => setTimeout(resolve, 2000))
  overlaySaving.value = false
}
const delayedLoading = ref(false)
const runRequest = async (ms: number) => {
  delayedLoading.value = true
  await new Promise(resolve => setTimeout(resolve, ms))
  delayedLoading.value = false
}
</script>

<template>
  <div class="mx-auto flex max-w-3xl flex-col gap-6 p-4 sm:p-6">
    <!-- 1. 기본: 아이콘 + 제목 + 저장 버튼 (loading) -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.section.appearance')"
        icon="i-lucide-palette"
        :actions="[{ label: $t('demo.save'), icon: 'i-lucide-check', loading: saving, onClick: save }]"
      />
    </UCard>

    <!-- 2. 설명 + 버튼 두 개 (보조 버튼은 neutral outline) -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.section.members')"
        :description="$t('demo.section.membersDescription')"
        icon="i-lucide-users"
        :actions="[
          { label: $t('demo.section.export'), icon: 'i-lucide-download', color: 'neutral', variant: 'outline' },
          { label: $t('demo.section.invite'), icon: 'i-lucide-user-plus' }
        ]"
      />
    </UCard>

    <!-- 3. #actions 슬롯: 버튼이 아닌 요소 (검색창) + 버튼 -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.section.documents')"
        icon="i-lucide-files"
        :actions="[{ icon: 'i-lucide-plus', tooltip: $t('demo.section.add') }]"
      >
        <template #actions>
          <UInput
            v-model="search"
            icon="i-lucide-search"
            size="sm"
            :placeholder="$t('demo.section.search')"
            class="w-40"
          />
        </template>
      </GBlockSectionHeader>
    </UCard>

    <!-- 4. 작은 제목(h3), 아이콘 색 변경, 모바일에서는 버튼 아이콘만 -->
    <UCard>
      <GBlockSectionHeader
        as="h3"
        :title="$t('demo.section.danger')"
        icon="i-lucide-triangle-alert"
        icon-class="text-error"
        :ui="{ title: 'text-base' }"
        :actions="[{ label: $t('demo.section.delete'), icon: 'i-lucide-trash-2', color: 'error', variant: 'soft', ui: { label: 'sr-only sm:not-sr-only' } }]"
      />
    </UCard>

    <!-- 5. 아이콘 없이, 긴 제목은 말줄임 -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.section.longTitle')"
        :actions="[{ label: $t('demo.section.more'), trailingIcon: 'i-lucide-chevron-right', color: 'neutral', variant: 'ghost', to: '/panels' }]"
      />
    </UCard>

    <!-- 6. 확인 창 (useConfirm) -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.confirm.title')"
        icon="i-lucide-message-circle-question"
        :description="confirmResult === undefined ? undefined : $t('demo.confirm.result', { value: String(confirmResult) })"
        :actions="[
          { label: $t('demo.confirm.basic'), color: 'neutral', variant: 'outline', onClick: confirmBasic },
          { label: $t('demo.confirm.delete'), color: 'error', variant: 'soft', onClick: confirmDelete },
          { label: $t('demo.confirm.delete'), color: 'error', variant: 'soft', onClick: confirmDelete2 },
          { label: $t('demo.confirm.async'), onClick: confirmAsync }
        ]"
      />
    </UCard>

    <!-- 7. 알림 (useNotify) -->
    <UCard>
      <GBlockSectionHeader
        :title="$t('demo.notify.title')"
        icon="i-lucide-bell"
        :actions="[
          { label: $t('demo.notify.success'), color: 'success', variant: 'soft', onClick: () => notify.success($t('demo.notify.successMsg')) },
          { label: $t('demo.notify.info'), color: 'info', variant: 'soft', onClick: () => notify.info($t('demo.notify.infoMsg')) },
          { label: $t('demo.notify.warning'), color: 'warning', variant: 'soft', onClick: () => notify.warning($t('demo.notify.warningMsg')) },
          { label: $t('demo.notify.error'), color: 'error', variant: 'soft', onClick: () => notify.error($t('demo.notify.errorMsg'), $t('demo.notify.errorDesc')) },
          { label: $t('demo.notify.fromError'), color: 'neutral', variant: 'outline', onClick: notifyFromError },
          { label: $t('demo.notify.apiError'), color: 'neutral', variant: 'outline', onClick: notifyApiError }
        ]"
      />
    </UCard>

    <!-- 8. 설정 화면: GBlockSection (plain, divided) + GBlockSettingRow -->
    <GBlockSection
      :title="$t('demo.settings.title')"
      :tooltip="$t('demo.settings.tooltipSection')"
      :description="$t('demo.settings.description')"
      icon="i-lucide-palette"
      variant="plain"
      divided
      as="h3"
      :ui="{ title: 'text-xl', icon: 'text-xs', description: 'text-sm' }"
    >
      <GBlockSettingRow
        :label="$t('demo.settings.darkMode')"
        :description="$t('demo.settings.darkModeHelp')"
        :tooltip="$t('demo.settings.tooltipDark')"
        for="demo-dark"
      >
        <USwitch id="demo-dark" v-model="dark" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.settings.language')" :description="$t('demo.settings.languageHelp')" icon="i-lucide-languages">
        <USelect
          :model-value="locale"
          :items="languageItems"
          size="sm"
          class="w-36"
          @update:model-value="setLocale($event as typeof locale)"
        />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.settings.density')">
        <USelect
          v-model="density"
          :items="[{ label: $t('demo.settings.compact'), value: 'compact' }, { label: $t('demo.settings.comfortable'), value: 'comfortable' }]"
          size="sm"
          class="w-36"
        />
      </GBlockSettingRow>
      <GBlockSettingRow
        :label="$t('demo.settings.nickname')"
        :description="$t('demo.settings.nicknameHelp')"
        for="demo-nickname"
        stacked
      >
        <UInput id="demo-nickname" v-model="nickname" class="w-full" />
      </GBlockSettingRow>

      <template #footer>
        <UButton
          :label="$t('demo.settings.save')"
          icon="i-lucide-check"
          size="sm"
          @click="notify.success($t('demo.section.saved'))"
        />
      </template>
    </GBlockSection>

    <!-- 9. plain 섹션 + h3 소제목 묶음 -->
    <GBlockSection
      :title="$t('demo.settings.notifyTitle')"
      :description="$t('demo.settings.notifyDesc')"
      icon="i-lucide-bell"
      variant="plain"
    >
      <GBlockSection
        as="h3"
        :title="$t('demo.settings.email')"
        divided
        variant="plain"
      >
        <GBlockSettingRow :label="$t('demo.settings.email')" :description="$t('demo.settings.emailHelp')">
          <USwitch v-model="emailOn" />
        </GBlockSettingRow>
        <div class="py-3">
          <UButton
            :label="$t('demo.settings.save')"
            icon="i-lucide-check"
            size="sm"

            @click="notify.success($t('demo.section.saved'))"
          />
        </div>

        <UButton
          :label="$t('demo.settings.save')"
          icon="i-lucide-check"
          size="sm"
          class="my-2"
          @click="notify.success($t('demo.section.saved'))"
        />

        <GBlockSettingRow :label="$t('demo.settings.weekly')" :description="$t('demo.settings.weeklyHelp')">
          <USwitch v-model="weeklyOn" />
        </GBlockSettingRow>
      </GBlockSection>
      <GBlockSection as="h3" :title="$t('demo.settings.push')" divided>
        <GBlockSettingRow :label="$t('demo.settings.push')">
          <USwitch v-model="pushOn" />
        </GBlockSettingRow>
      </GBlockSection>
    </GBlockSection>

    <!-- 10. 배지 (GBadge + defineBadgeMap) -->
    <GBlockSection
      :title="$t('demo.badge.title')"
      :description="$t('demo.badge.description')"
      icon="i-lucide-tag"
      divided
    >
      <div v-for="member in members" :key="member.name" class="flex items-center gap-3 py-2.5 text-sm">
        <span class="w-16 font-medium text-highlighted">{{ member.name }}</span>
        <GBadge :value="member.role" :map="roleBadges" />
        <GBadge :value="member.status" :map="statusBadges" />
      </div>
      <div class="flex flex-wrap items-center gap-2 py-2.5">
        <GBadge value="owner" :map="roleBadges" size="xs" />
        <GBadge value="owner" :map="roleBadges" size="md" />
        <GBadge
          value="owner"
          :map="roleBadges"
          size="lg"
          variant="outline"
        />
        <GBadge value="done" :map="statusBadges" color="neutral" />
      </div>
    </GBlockSection>

    <!-- 11. 날짜·숫자 (GTime + useFormat) -->
    <GBlockSection
      :title="$t('demo.format.title')"
      :description="$t('demo.format.description')"
      icon="i-lucide-calendar-clock"
      divided
    >
      <GBlockSettingRow :label="$t('demo.format.dateTime')">
        <GTime :value="sampleDate" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.date')">
        <GTime :value="sampleDate" format="date" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.time')">
        <GTime :value="sampleDate" format="time" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.long')">
        <GTime :value="sampleDate" :options="{ dateStyle: 'full', timeStyle: 'short' }" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.relative')">
        <div class="flex flex-wrap gap-x-4 gap-y-1">
          <GTime
            v-for="time in recentTimes"
            :key="time"
            :value="time"
            relative
          />
        </div>
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.empty')">
        <GTime :value="null" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.number')">
        {{ format.number(1234567.891) }} · {{ format.number(0.256, { style: 'percent' }) }}
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.format.bytes')">
        {{ format.bytes(512) }} · {{ format.bytes(1536000) }} · {{ format.bytes(5368709120) }}
      </GBlockSettingRow>
    </GBlockSection>

    <!-- 12. 로딩 표시 (GLoading) -->
    <GBlockSection
      :title="$t('demo.loading.title')"
      :description="$t('demo.loading.description')"
      icon="i-lucide-loader-circle"
      divided
    >
      <GBlockSettingRow :label="$t('demo.loading.block')" stacked>
        <div class="w-full rounded-md border border-dashed border-default">
          <GLoading />
        </div>
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.loading.inline')">
        <GLoading variant="inline" size="sm" :label="$t('demo.loading.inlineLabel')" />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.loading.overlay')" stacked>
        <div class="relative w-full rounded-md border border-default p-4 text-sm">
          <p>{{ $t('demo.loading.overlayContent') }}</p>
          <UButton
            class="mt-3"
            size="sm"
            :label="$t('demo.loading.overlayStart')"
            @click="saveWithOverlay"
          />
          <GLoading v-if="overlaySaving" variant="overlay" />
        </div>
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.loading.delay')" :description="$t('demo.loading.delayHelp')">
        <UButton
          size="sm"
          variant="outline"
          :label="$t('demo.loading.fast')"
          @click="runRequest(200)"
        />
        <UButton
          size="sm"
          variant="outline"
          :label="$t('demo.loading.slow')"
          @click="runRequest(2000)"
        />
        <GLoading
          v-if="delayedLoading"
          variant="inline"
          size="sm"
          :delay="300"
        />
      </GBlockSettingRow>
      <GBlockSettingRow :label="$t('demo.loading.sizes')">
        <GLoading variant="inline" size="sm" label="" />
        <GLoading variant="inline" label="" />
        <GLoading variant="inline" size="lg" label="" />
      </GBlockSettingRow>
    </GBlockSection>
  </div>
</template>
