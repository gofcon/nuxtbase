<script setup lang="ts">
// 로그인 페이지 (layer 기본). 앱에서 같은 경로(app/pages/login.vue)로 덮어쓸 수 있음
// header / footer 없이 화면 전체 사용 (app.vue)
// 로그인 방법은 app.config auth.providers: google (Google 버튼), email (이메일 · 비밀번호 + 가입)
definePageMeta({ layout: false, header: false, footer: false })

const appConfig = useAppConfig()
const route = useRoute()
const { signIn, signInEmail, signUpEmail } = useAuth()
const { t } = useI18n()

useSeoMeta({ title: () => t('nuxtbase.user.login') })

const providers = computed(() => appConfig.auth.providers ?? ['google'])
const hasGoogle = computed(() => providers.value.includes('google'))
const hasEmail = computed(() => providers.value.includes('email'))
const redirect = computed(() => safeRedirect(route.query.redirect, appConfig.auth.home))

const loading = ref<'google' | 'email' | null>(null)
// Google 에서 실패하고 돌아오면 ?error=... 가 붙음
const error = ref(typeof route.query.error === 'string' ? route.query.error : '')

async function loginWithGoogle() {
  loading.value = 'google'
  error.value = ''
  try {
    await signIn('google', redirect.value)
  } catch (e) {
    error.value = toErrorMessage(e, t('nuxtbase.login.startFailed')) ?? ''
    loading.value = null
  }
}

// 이메일 로그인 / 가입
const mode = ref<'signIn' | 'signUp'>('signIn')
const form = reactive({ name: '', email: '', password: '' })
const MIN_PASSWORD = 8
const formValid = computed(() =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())
  && form.password.length >= MIN_PASSWORD
  && (mode.value === 'signIn' || !!form.name.trim())
)

async function submitEmail() {
  if (!formValid.value) return
  loading.value = 'email'
  error.value = ''
  try {
    if (mode.value === 'signUp') {
      await signUpEmail({ name: form.name.trim(), email: form.email.trim(), password: form.password })
    } else {
      await signInEmail({ email: form.email.trim(), password: form.password })
    }
    await navigateTo(redirect.value)
  } catch (e) {
    error.value = toErrorMessage(e, t('nuxtbase.login.startFailed')) ?? ''
  } finally {
    loading.value = null
  }
}

function toggleMode() {
  mode.value = mode.value === 'signIn' ? 'signUp' : 'signIn'
  error.value = ''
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
          {{ mode === 'signUp' ? $t('nuxtbase.login.signUpTitle', { name: appConfig.site.name }) : $t('nuxtbase.login.title', { name: appConfig.site.name }) }}
        </h1>
        <p class="text-sm text-muted">
          {{ hasEmail ? $t('nuxtbase.login.descriptionEmail') : $t('nuxtbase.login.description') }}
        </p>
      </div>

      <UAlert
        v-if="error"
        color="error"
        variant="subtle"
        icon="i-lucide-circle-alert"
        :description="$t('nuxtbase.login.failed', { error })"
        class="mt-6"
      />

      <form
        v-if="hasEmail"
        class="mt-6 flex flex-col gap-3"
        @submit.prevent="submitEmail"
      >
        <UFormField v-if="mode === 'signUp'" :label="$t('nuxtbase.login.name')">
          <UInput
            v-model="form.name"
            autocomplete="name"
            class="w-full"
          />
        </UFormField>
        <UFormField :label="$t('nuxtbase.login.email')">
          <UInput
            v-model="form.email"
            type="email"
            autocomplete="email"
            class="w-full"
          />
        </UFormField>
        <UFormField
          :label="$t('nuxtbase.login.password')"
          :hint="mode === 'signUp' ? $t('nuxtbase.login.passwordHint', { min: MIN_PASSWORD }) : undefined"
        >
          <UInput
            v-model="form.password"
            type="password"
            :autocomplete="mode === 'signUp' ? 'new-password' : 'current-password'"
            class="w-full"
          />
        </UFormField>
        <UButton
          type="submit"
          size="lg"
          block
          :loading="loading === 'email'"
          :disabled="!formValid || loading === 'google'"
          :label="mode === 'signUp' ? $t('nuxtbase.login.signUp') : $t('nuxtbase.login.signIn')"
        />
        <UButton
          variant="link"
          color="neutral"
          size="sm"
          class="self-center"
          :label="mode === 'signUp' ? $t('nuxtbase.login.toSignIn') : $t('nuxtbase.login.toSignUp')"
          @click="toggleMode"
        />
      </form>

      <USeparator
        v-if="hasEmail && hasGoogle"
        :label="$t('nuxtbase.login.or')"
        class="mt-4"
      />

      <UButton
        v-if="hasGoogle"
        icon="i-simple-icons-google"
        color="neutral"
        variant="outline"
        size="lg"
        block
        :loading="loading === 'google'"
        :disabled="loading === 'email'"
        class="mt-6"
        @click="loginWithGoogle"
      >
        {{ $t('nuxtbase.login.google') }}
      </UButton>

      <div class="mt-4 text-center">
        <ULink to="/" class="text-sm text-muted">
          {{ $t('nuxtbase.login.home') }}
        </ULink>
      </div>
    </UCard>
  </div>
</template>
