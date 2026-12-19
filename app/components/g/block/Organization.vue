<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import type { GBlockSectionHeaderAction } from './SectionHeader.vue'

/**
 * 조직 · 멤버 관리 (app.config auth.organization.enabled)
 *   <GBlockOrganization>
 *     <template #stats="{ organization, members }"> 활성 조직 카드에 앱 통계 </template>
 *     <template #member-extra="{ member }"> 멤버 행 오른쪽에 앱 정보 </template>
 *   </GBlockOrganization>
 * - 받은 초대 (수락 · 거절), 활성 조직 (전환 · 만들기 · 나가기), 멤버 (역할 · 내보내기), 초대 보내기 · 취소
 * - owner: 모두 / admin: 초대 · 멤버 내보내기 / member: 보기만
 */
const props = withDefaults(defineProps<{
  title?: string
  description?: string
  icon?: string
  tooltip?: string
  as?: string
  variant?: 'card' | 'plain'
  actions?: GBlockSectionHeaderAction[]
  ui?: Partial<Record<'root' | 'header' | 'body' | 'footer' | 'title' | 'icon' | 'description' | 'actions', string>>
}>(), {
  title: undefined,
  description: undefined,
  icon: 'i-lucide-building-2',
  tooltip: undefined,
  as: 'h2',
  variant: 'card',
  actions: undefined,
  ui: undefined
})

defineSlots<{
  /** 활성 조직 카드 아래 (앱 통계) */
  'stats'?: (props: { organization: NonNullable<ReturnType<typeof useOrganization>['active']['value']>, members: OrganizationMember[] }) => unknown
  /** 멤버 행 오른쪽 (역할 배지 앞) */
  'member-extra'?: (props: { member: OrganizationMember }) => unknown
}>()

const { t } = useI18n()
const notify = useNotify()
const confirm = useConfirm()
const { user } = useAuth()
const org = useOrganization()

const roleBadges = defineBadgeMap({
  owner: { label: 'nuxtbase.organization.roles.owner', color: 'warning', variant: 'subtle', icon: 'i-lucide-crown' },
  admin: { label: 'nuxtbase.organization.roles.admin', color: 'info', variant: 'subtle' },
  member: { label: 'nuxtbase.organization.roles.member', color: 'neutral', variant: 'subtle' }
})

// 첫 읽기가 끝날 때까지 로딩 표시 (서버 렌더 때부터. 안 그러면 '조직 없음' 이 잠깐 보임)
const pending = ref(org.enabled.value && !org.loaded.value)
onMounted(async () => {
  try {
    await org.load()
  } catch (err) {
    notify.fromError(err)
  } finally {
    pending.value = false
  }
})

/** 동작 실행: 성공하면 success 문구, 실패하면 오류 알림 */
async function act(action: () => Promise<unknown>, success?: string) {
  try {
    await action()
    if (success) notify.success(success)
    return true
  } catch (err) {
    notify.fromError(err)
    return false
  }
}

const initial = (name?: string | null) => (name?.trim() || '?').slice(0, 1).toUpperCase()

// 조직 전환
const switchItems = computed<SelectItem[]>(() => org.organizations.value.map(o => ({ label: o.name, value: o.id })))
const activeId = computed({
  get: () => org.active.value?.id,
  set: (id) => {
    if (id && id !== org.active.value?.id) act(() => org.setActive(id))
  }
})

// 조직 만들기
const createOpen = ref(false)
const createName = ref('')
const creating = ref(false)
async function submitCreate() {
  if (!createName.value.trim()) return
  creating.value = true
  const ok = await act(() => org.create({ name: createName.value }), t('nuxtbase.organization.created'))
  creating.value = false
  if (ok) {
    createOpen.value = false
    createName.value = ''
  }
}

const headerActions = computed<GBlockSectionHeaderAction[]>(() => [
  ...(props.actions ?? []),
  {
    icon: 'i-lucide-plus',
    label: t('nuxtbase.organization.create'),
    color: 'neutral',
    variant: 'outline',
    disabled: !org.canCreate.value,
    tooltip: org.canCreate.value ? undefined : t('nuxtbase.organization.limitReached', { limit: useAppConfig().auth.organization?.limit }),
    onClick: () => {
      createOpen.value = true
    }
  }
])

// 나가기
async function leave() {
  const name = org.active.value?.name
  await confirm({
    title: t('nuxtbase.organization.leaveTitle'),
    description: t('nuxtbase.organization.leaveMessage', { name }),
    confirmLabel: t('nuxtbase.organization.leave'),
    destructive: true,
    onConfirm: () => org.leave()
  })
}

// 멤버
const isOwner = computed(() => org.myRole.value === 'owner')
const roleItems = computed<SelectItem[]>(() => (['admin', 'member'] as const).map(role => ({ label: t(`nuxtbase.organization.roles.${role}`), value: role })))

function changeRole(member: OrganizationMember, role: OrganizationRole) {
  if (role !== member.role) act(() => org.updateMemberRole(member.id, role))
}

async function removeMember(member: OrganizationMember) {
  await confirm({
    title: t('nuxtbase.organization.removeTitle'),
    description: t('nuxtbase.organization.removeMessage', { name: member.user.name || member.user.email }),
    confirmLabel: t('nuxtbase.organization.remove'),
    destructive: true,
    onConfirm: () => org.removeMember(member.id)
  })
}

// 초대
const inviteEmail = ref('')
const inviteRole = ref<'admin' | 'member'>('member')
const inviting = ref(false)
const emailValid = computed(() => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail.value.trim()))
async function submitInvite() {
  if (!emailValid.value) return
  inviting.value = true
  const ok = await act(() => org.invite(inviteEmail.value, inviteRole.value), t('nuxtbase.organization.invited', { email: inviteEmail.value.trim() }))
  inviting.value = false
  if (ok) inviteEmail.value = ''
}
</script>

<template>
  <GBlockSection
    :title="title ?? $t('nuxtbase.organization.title')"
    :description="description"
    :icon="icon"
    :tooltip="tooltip"
    :as="as"
    :variant="variant"
    :actions="headerActions"
    :ui="{ ...ui, body: ['flex flex-col gap-6', ui?.body].filter(Boolean).join(' ') }"
  >
    <GLoading v-if="pending" />

    <template v-else>
      <!-- 받은 초대 -->
      <UAlert
        v-if="org.received.value.length"
        color="warning"
        variant="subtle"
        icon="i-lucide-mail"
        :title="$t('nuxtbase.organization.received', { count: org.received.value.length })"
      >
        <template #description>
          <ul class="mt-2 divide-y divide-default">
            <li
              v-for="inv in org.received.value"
              :key="inv.id"
              class="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
            >
              <span class="flex min-w-0 items-center gap-2">
                <span class="truncate font-medium text-highlighted">{{ inv.organizationName }}</span>
                <GBadge
                  :value="inv.role || 'member'"
                  :map="roleBadges"
                  size="xs"
                />
              </span>
              <span class="flex shrink-0 gap-2">
                <UButton
                  size="xs"
                  icon="i-lucide-check"
                  :label="$t('nuxtbase.organization.accept')"
                  @click="act(() => org.accept(inv.id), $t('nuxtbase.organization.accepted'))"
                />
                <UButton
                  size="xs"
                  color="neutral"
                  variant="outline"
                  icon="i-lucide-x"
                  :label="$t('nuxtbase.organization.reject')"
                  @click="act(() => org.reject(inv.id))"
                />
              </span>
            </li>
          </ul>
        </template>
      </UAlert>

      <!-- 활성 조직 -->
      <div v-if="org.active.value" class="flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex min-w-0 items-center gap-3">
            <UAvatar
              :src="org.active.value.logo ?? undefined"
              :text="initial(org.active.value.name)"
              size="lg"
              :ui="{ root: 'rounded-lg bg-primary', fallback: 'text-inverted font-bold' }"
            />
            <div class="min-w-0">
              <div class="flex items-center gap-2">
                <h3 class="truncate font-semibold text-highlighted">
                  {{ org.active.value.name }}
                </h3>
                <GBadge
                  v-if="org.myRole.value"
                  :value="org.myRole.value"
                  :map="roleBadges"
                  size="xs"
                />
                <UBadge
                  v-if="isPersonalOrganization(org.active.value)"
                  :label="$t('nuxtbase.organization.personal')"
                  color="neutral"
                  variant="outline"
                  size="xs"
                />
              </div>
              <p class="truncate text-xs text-muted">
                @{{ org.active.value.slug }} · {{ $t('nuxtbase.organization.memberCount', { count: org.members.value.length }) }}
              </p>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <USelect
              v-if="switchItems.length > 1"
              v-model="activeId"
              :items="switchItems"
              size="sm"
              icon="i-lucide-arrow-left-right"
              :aria-label="$t('nuxtbase.organization.switch')"
              class="w-48"
            />
            <UButton
              v-if="!isOwner"
              size="sm"
              color="error"
              variant="ghost"
              icon="i-lucide-log-out"
              :label="$t('nuxtbase.organization.leave')"
              @click="leave"
            />
          </div>
        </div>

        <slot
          name="stats"
          :organization="org.active.value"
          :members="org.members.value"
        />
      </div>

      <UEmpty
        v-else
        icon="i-lucide-building-2"
        :title="$t('nuxtbase.organization.none')"
        :description="$t('nuxtbase.organization.noneDescription')"
        variant="naked"
      />

      <!-- 멤버 -->
      <div v-if="org.active.value" class="flex flex-col gap-2">
        <h4 class="text-sm font-medium text-highlighted">
          {{ $t('nuxtbase.organization.members') }}
        </h4>
        <ul class="divide-y divide-default rounded-md border border-default">
          <li
            v-for="member in org.members.value"
            :key="member.id"
            class="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          >
            <span class="flex min-w-0 items-center gap-2">
              <UAvatar
                :src="member.user.image ?? undefined"
                :alt="member.user.name"
                size="sm"
              />
              <span class="min-w-0">
                <span class="block truncate text-sm font-medium text-highlighted">
                  {{ member.user.name }}
                  <span v-if="member.userId === user?.id" class="text-xs font-normal text-muted">({{ $t('nuxtbase.organization.me') }})</span>
                </span>
                <span class="block truncate text-xs text-muted">{{ member.user.email }}</span>
              </span>
            </span>

            <span class="flex shrink-0 items-center gap-2">
              <slot name="member-extra" :member="member" />
              <USelect
                v-if="isOwner && member.role !== 'owner'"
                :model-value="member.role"
                :items="roleItems"
                size="xs"
                class="w-28"
                :aria-label="$t('nuxtbase.organization.role')"
                @update:model-value="changeRole(member, $event as OrganizationRole)"
              />
              <GBadge
                v-else
                :value="member.role"
                :map="roleBadges"
                size="xs"
              />
              <UButton
                v-if="org.canManage.value && member.role !== 'owner' && member.userId !== user?.id"
                size="xs"
                color="error"
                variant="ghost"
                icon="i-lucide-user-minus"
                :aria-label="$t('nuxtbase.organization.remove')"
                @click="removeMember(member)"
              />
            </span>
          </li>
        </ul>
      </div>

      <!-- 초대 -->
      <div v-if="org.active.value && org.canManage.value" class="flex flex-col gap-2">
        <h4 class="text-sm font-medium text-highlighted">
          {{ $t('nuxtbase.organization.invite') }}
        </h4>
        <form class="flex flex-wrap gap-2" @submit.prevent="submitInvite">
          <UInput
            v-model="inviteEmail"
            type="email"
            icon="i-lucide-mail"
            :placeholder="$t('nuxtbase.organization.inviteEmail')"
            :aria-label="$t('nuxtbase.organization.inviteEmail')"
            class="min-w-48 flex-1"
          />
          <USelect
            v-model="inviteRole"
            :items="roleItems"
            class="w-28"
            :aria-label="$t('nuxtbase.organization.role')"
          />
          <UButton
            type="submit"
            icon="i-lucide-send"
            :label="$t('nuxtbase.organization.sendInvite')"
            :loading="inviting"
            :disabled="!emailValid"
          />
        </form>

        <ul v-if="org.invitations.value.length" class="divide-y divide-default rounded-md border border-default">
          <li
            v-for="inv in org.invitations.value"
            :key="inv.id"
            class="flex flex-wrap items-center justify-between gap-2 px-3 py-2"
          >
            <span class="flex min-w-0 items-center gap-2">
              <UIcon name="i-lucide-clock" class="shrink-0 text-muted" />
              <span class="truncate text-sm">{{ inv.email }}</span>
              <GBadge
                :value="inv.role || 'member'"
                :map="roleBadges"
                size="xs"
              />
            </span>
            <span class="flex shrink-0 items-center gap-2">
              <span class="text-xs text-muted">
                {{ $t('nuxtbase.organization.expires') }} <GTime :value="inv.expiresAt" relative />
              </span>
              <UButton
                size="xs"
                color="neutral"
                variant="ghost"
                icon="i-lucide-x"
                :aria-label="$t('nuxtbase.organization.cancelInvite')"
                @click="act(() => org.cancel(inv.id))"
              />
            </span>
          </li>
        </ul>
      </div>
    </template>

    <UModal v-model:open="createOpen" :title="$t('nuxtbase.organization.create')">
      <template #body>
        <form class="flex flex-col gap-4" @submit.prevent="submitCreate">
          <UFormField :label="$t('nuxtbase.organization.name')" required>
            <UInput
              v-model="createName"
              autofocus
              class="w-full"
              :maxlength="60"
            />
          </UFormField>
          <div class="flex justify-end gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              :label="$t('nuxtbase.confirm.cancel')"
              @click="createOpen = false"
            />
            <UButton
              type="submit"
              :label="$t('nuxtbase.organization.create')"
              :loading="creating"
              :disabled="!createName.trim()"
            />
          </div>
        </form>
      </template>
    </UModal>
  </GBlockSection>
</template>
