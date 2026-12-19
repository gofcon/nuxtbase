<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// header 사용자 메뉴: 로그인 전 → 로그인 버튼, 로그인 후 → 아바타 + 드롭다운(이름/이메일, 조직, 언어, 로그아웃)
// - 조직: app.config auth.organization.enabled 이고 조직이 2개 이상이면 전환 메뉴
// - items: 앱 메뉴 묶음 (언어 아래, 로그아웃 위). <AppUserMenu :items="[[{ label: '설정', to: '/settings' }]]" />
const props = defineProps<{
  items?: DropdownMenuItem[][]
}>()

const { user, loggedIn, signOut } = useAuth()
const org = useOrganization()
const notify = useNotify()
const appConfig = useAppConfig()
const route = useRoute()
const { t, locale, locales, setLocale } = useI18n()

// 언어 선택: 선택하면 cookie(i18n_locale)에 저장 → 다음 방문에도 유지
const languageItems = computed<DropdownMenuItem[]>(() => locales.value.map(item => ({
  label: item.name ?? item.code,
  type: 'checkbox' as const,
  checked: item.code === locale.value,
  onSelect: (e: Event) => {
    e.preventDefault()
    setLocale(item.code)
  }
})))

const organizationItems = computed<DropdownMenuItem[]>(() => org.organizations.value.map(item => ({
  label: item.name,
  type: 'checkbox' as const,
  checked: item.id === org.active.value?.id,
  onSelect: () => {
    if (item.id !== org.active.value?.id) org.setActive(item.id).catch(err => notify.fromError(err))
  }
})))

const menuItems = computed<DropdownMenuItem[][]>(() => [
  [{ type: 'label', label: user.value?.name, description: user.value?.email }],
  ...(org.enabled.value && org.organizations.value.length > 1
    ? [[{ label: org.active.value?.name ?? t('nuxtbase.organization.switch'), icon: 'i-lucide-building-2', children: organizationItems.value }]]
    : []),
  [{ label: t('nuxtbase.user.language'), icon: 'i-lucide-languages', children: languageItems.value }],
  ...(props.items ?? []),
  [{ label: t('nuxtbase.user.logout'), icon: 'i-lucide-log-out', onSelect: () => signOut() }]
])

// 메뉴를 처음 열 때 조직 목록을 읽음
function onOpen(open: boolean) {
  if (open && org.enabled.value && !org.loaded.value) org.refresh().catch(() => {})
}
</script>

<template>
  <UDropdownMenu
    v-if="loggedIn && user"
    :items="menuItems"
    :content="{ align: 'end' }"
    :ui="{ content: 'gof-popup w-56' }"
    @update:open="onOpen"
  >
    <UButton
      color="neutral"
      variant="ghost"
      square
      :aria-label="user.name"
    >
      <UAvatar :src="user.image ?? undefined" :alt="user.name" size="xs" />
    </UButton>
  </UDropdownMenu>

  <UButton
    v-else
    icon="i-lucide-user"
    color="neutral"
    variant="ghost"
    :to="{ path: appConfig.auth.loginPath, query: route.path === appConfig.auth.loginPath ? undefined : { redirect: route.fullPath } }"
    :aria-label="$t('nuxtbase.user.login')"
  />
</template>
