<script setup lang="ts">
// 로그인 페이지 (layer 기본). 앱에서 같은 경로(app/pages/login.vue)로 덮어쓸 수 있음
// header / footer 없이 화면 전체 사용 (app.vue)
definePageMeta({ layout: false, header: false, footer: false })

const appConfig = useAppConfig()
const route = useRoute()
const { signIn } = useAuth()

useSeoMeta({ title: '로그인' })

const loading = ref(false)
// Google 에서 실패하고 돌아오면 ?error=... 가 붙음
const error = ref(typeof route.query.error === 'string' ? route.query.error : '')

async function loginWithGoogle() {
  loading.value = true
  error.value = ''
  try {
    await signIn('google', safeRedirect(route.query.redirect, appConfig.auth.home))
  } catch (e) {
    error.value = (e as { message?: string })?.message || '로그인을 시작하지 못했습니다.'
    loading.value = false
  }
}
</script>

<template>
  <div class="flex flex-1 items-center justify-center bg-muted p-4">
    <UCard class="w-full max-w-sm">
      <div class="flex flex-col items-center gap-3 text-center">
        <NuxtImg
          :src="appConfig.site.logo"
          :alt="appConfig.site.name"
          width="48"
          height="48"
          class="size-12 rounded-md"
        />
        <h1 class="text-xl font-bold text-highlighted">
          {{ appConfig.site.name }} 로그인
        </h1>
        <p class="text-sm text-muted">
          회사 Google 계정으로 로그인하세요.
        </p>
      </div>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :description="`로그인에 실패했습니다. (${error})`"
        class="mt-6"
      />

      <UButton
        icon="i-simple-icons-google"
        color="neutral"
        variant="outline"
        size="lg"
        block
        :loading="loading"
        class="mt-6"
        @click="loginWithGoogle"
      >
        Google 로 계속하기
      </UButton>

      <div class="mt-4 text-center">
        <ULink
          to="/"
          class="text-sm text-muted"
        >
          홈으로
        </ULink>
      </div>
    </UCard>
  </div>
</template>
