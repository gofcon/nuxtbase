<script setup lang="ts">
// 데모: 화면 설정 (GBlockAppearance) + 조직 · 멤버 (GBlockOrganization)
// - 개인 색 · 조직은 로그인해야 보임 (auth: true)
// - 모바일에서 왼쪽 패널을 넓게 (panels.left.mobileSize)
definePageMeta({ auth: true, panels: { right: false, left: { mobileSize: 'md' } } })

const { auth } = useAppConfig()
</script>

<template>
  <div class="mx-auto flex max-w-3xl flex-col gap-6 p-4">
    <GBlockAppearance :locale-flags="{ ko: '🇰🇷', en: '🇺🇸' }">
      <!-- 앱이 개인 색 미리보기를 끼우는 자리 -->
      <template #preview="{ color }">
        <div class="flex flex-wrap items-center gap-3 rounded-lg border border-default bg-muted/50 p-3 text-xs">
          <span class="text-muted">{{ $t('demo.preview') }}</span>
          <span
            class="inline-flex size-6 items-center justify-center rounded-full font-bold text-white"
            :style="{ backgroundColor: color }"
          >1</span>
          <GIconText
            icon="i-lucide-user"
            :truncate="false"
            class="gap-1 rounded px-2 py-0.5 font-bold text-white"
            :style="{ backgroundColor: color }"
          >
            {{ color }}
          </GIconText>
        </div>
      </template>
    </GBlockAppearance>

    <GBlockOrganization v-if="auth.organization.enabled">
      <template #stats="{ members }">
        <p class="text-xs text-muted">
          {{ $t('demo.orgStats', { count: members.filter(m => m.role !== 'member').length }) }}
        </p>
      </template>
    </GBlockOrganization>
  </div>
</template>
