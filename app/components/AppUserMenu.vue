<script setup lang="ts">
import type { DropdownMenuItem } from '@nuxt/ui'

// header 사용자 메뉴: 로그인 전 → 로그인 버튼, 로그인 후 → 아바타 + 드롭다운(이름/이메일, 로그아웃)
const { user, loggedIn, signOut } = useAuth()
const appConfig = useAppConfig()
const route = useRoute()

const items = computed<DropdownMenuItem[][]>(() => [
  [{ type: 'label', label: user.value?.name, description: user.value?.email }],
  [{ label: '로그아웃', icon: 'i-lucide-log-out', onSelect: () => signOut() }]
])
</script>

<template>
  <UDropdownMenu
    v-if="loggedIn && user"
    :items="items"
    :content="{ align: 'end' }"
    :ui="{ content: 'gof-popup w-56' }"
  >
    <UButton
      color="neutral"
      variant="ghost"
      square
      :aria-label="user.name"
    >
      <UAvatar
        :src="user.image ?? undefined"
        :alt="user.name"
        size="xs"
      />
    </UButton>
  </UDropdownMenu>

  <UButton
    v-else
    icon="i-lucide-user"
    color="neutral"
    variant="ghost"
    :to="{ path: appConfig.auth.loginPath, query: route.path === appConfig.auth.loginPath ? undefined : { redirect: route.fullPath } }"
    aria-label="Login"
  />
</template>
