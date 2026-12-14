<script setup lang="ts">
import type { NuxtError } from '#app'

/**
 * 에러 페이지 (404 / 500 등). 앱에서 app/error.vue 로 덮어쓸 수 있음
 * - app.vue 대신 그려지므로 header / footer / head 를 직접 구성 (패널 컨트롤러 없음)
 */
const props = defineProps<{ error: NuxtError }>()

useSiteHead()
const uiLocale = useUiLocale()

const { t } = useI18n()
const notFound = computed(() => props.error.statusCode === 404)
const title = computed(() => notFound.value ? t('nuxtbase.error.notFound') : t('nuxtbase.error.unknown'))
const description = computed(() => notFound.value
  ? t('nuxtbase.error.notFoundDescription')
  : t('nuxtbase.error.unknownDescription')
)

useSeoMeta({ title: () => `${props.error.statusCode} ${title.value}` })

// 개발 중에만 원래 에러 메시지 표시
const detail = import.meta.dev ? props.error.message : undefined
</script>

<template>
  <UApp :locale="uiLocale">
    <div class="flex min-h-dvh flex-col">
      <AppHeader :controllers="false" />

      <!-- min-h-0: UMain 기본 min-h(100vh - header)를 없애고 flex-1 로 남은 높이만 채움 (footer 만큼 넘치지 않게) -->
      <UMain class="flex min-h-0 flex-1 items-center justify-center p-6">
        <div class="flex max-w-md flex-col items-center gap-4 text-center">
          <p class="text-6xl font-bold text-(color:--ui-color-gof-500) dark:text-(color:--ui-color-gof-300)">
            {{ error.statusCode }}
          </p>
          <h1 class="text-2xl font-semibold text-highlighted">
            {{ title }}
          </h1>
          <p class="text-muted">
            {{ description }}
          </p>
          <pre v-if="detail" class="max-w-full overflow-x-auto rounded-md bg-elevated px-3 py-2 text-left text-xs text-muted">{{ detail }}</pre>
          <div class="mt-2 flex gap-2">
            <UButton
              icon="i-lucide-house"
              @click="clearError({ redirect: '/' })"
            >
              {{ $t('nuxtbase.error.home') }}
            </UButton>
            <UButton
              v-if="!notFound"
              icon="i-lucide-rotate-cw"
              color="neutral"
              variant="outline"
              @click="reloadNuxtApp()"
            >
              {{ $t('nuxtbase.error.retry') }}
            </UButton>
          </div>
        </div>
      </UMain>

      <AppFooter />
    </div>
  </UApp>
</template>
