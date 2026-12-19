export type OrganizationRole = 'owner' | 'admin' | 'member'

export interface OrganizationItem {
  id: string
  name: string
  slug: string
  logo?: string | null
  metadata?: unknown
  createdAt: Date | string
}

export interface OrganizationMember {
  id: string
  organizationId: string
  userId: string
  role: OrganizationRole
  createdAt: Date | string
  user: { id: string, name: string, email: string, image?: string | null }
}

export interface OrganizationInvitation {
  id: string
  organizationId: string
  organizationName?: string
  email: string
  role?: string | null
  status: 'pending' | 'accepted' | 'rejected' | 'canceled'
  inviterId: string
  expiresAt: Date | string
}

interface OrganizationState {
  /** 이 정보를 읽은 사용자 (다른 계정으로 로그인하면 버림) */
  userId: string | null
  organizations: OrganizationItem[]
  active: (OrganizationItem & { members: OrganizationMember[], invitations: OrganizationInvitation[] }) | null
  received: OrganizationInvitation[]
}

// 첫 읽기 (브라우저에서만 씀). 메뉴와 설정 화면이 동시에 불러도 한 번만
let loadRequest: Promise<void> | undefined

/** better-auth client 응답 { data, error } → data (error 면 throw) */
async function unwrap<T>(request: Promise<{ data: T | null, error: { message?: string, code?: string, status?: number } | null }>): Promise<T> {
  const { data, error } = await request
  if (error) {
    throw Object.assign(new Error(error.message || error.code || 'Organization error'), { code: error.code, statusCode: error.status })
  }
  return data as T
}

/** metadata 의 isDefault (개인 조직) */
export function isPersonalOrganization(org?: Pick<OrganizationItem, 'metadata'> | null) {
  if (!org?.metadata) return false
  try {
    const value = typeof org.metadata === 'string' ? JSON.parse(org.metadata) : org.metadata
    return !!(value as { isDefault?: boolean })?.isDefault
  } catch {
    return false
  }
}

/**
 * 조직 · 멤버 (app.config auth.organization.enabled 가 true 일 때)
 * - load(): 아직 읽지 않았을 때만 refresh
 * - refresh(): 내 조직 목록 · 활성 조직(멤버 · 보낸 초대) · 받은 초대를 한 번에 읽음 (브라우저에서)
 * - 동작은 better-auth 조직 API 를 그대로 부르고, 끝나면 refresh
 * - 역할: owner (모두) · admin (초대 · 멤버 내보내기) · member (보기만)
 */
export function useOrganization() {
  const { auth } = useAppConfig()
  // client 는 브라우저에서 쓸 때만 만듦 (구조 분해하면 SSR 에서도 만들어짐)
  const authState = useAuth()
  const { user, fetchSession } = authState
  const enabled = computed(() => !!auth.organization?.enabled)

  const state = useState<OrganizationState>('nuxtbase-organization', () => ({ userId: null, organizations: [], active: null, received: [] }))
  const loading = useState('nuxtbase-organization-loading', () => false)
  const loaded = computed(() => !!user.value && state.value.userId === user.value.id)

  const organizations = computed(() => loaded.value ? state.value.organizations : [])
  const active = computed(() => loaded.value ? state.value.active : null)
  const members = computed(() => active.value?.members ?? [])
  /** 활성 조직에서 보낸, 아직 대기 중인 초대 */
  const invitations = computed(() => (active.value?.invitations ?? []).filter(i => i.status === 'pending'))
  /** 내가 받은, 아직 대기 중인 초대 */
  const received = computed(() => (loaded.value ? state.value.received : []).filter(i => i.status === 'pending'))
  const myRole = computed(() => members.value.find(m => m.userId === user.value?.id)?.role ?? null)
  const canManage = computed(() => myRole.value === 'owner' || myRole.value === 'admin')
  /** 내 조직 수가 limit (app.config auth.organization.limit) 이상이면 false */
  const canCreate = computed(() => {
    const limit = auth.organization?.limit ?? 0
    return !limit || organizations.value.length < limit
  })

  /** 아직 읽지 않았으면 읽음 (이미 읽었으면 그대로, 읽는 중이면 그 요청을 같이 기다림) */
  async function load() {
    if (loaded.value) return
    loadRequest ??= refresh().finally(() => {
      loadRequest = undefined
    })
    return loadRequest
  }

  /** 다시 읽음 (withSession: 로그인 세션도 함께 다시 읽음) */
  async function refresh(withSession = false) {
    if (!enabled.value || !user.value) return
    loading.value = true
    try {
      const userId = user.value.id
      const org = authState.client.organization
      const [list, full, receivedList] = await Promise.all([
        unwrap(org.list()),
        unwrap(org.getFullOrganization()).catch(() => null),
        // 이메일 인증을 안 한 계정은 better-auth 가 받은 초대를 막음 (403) → 요청하지 않음
        user.value.emailVerified ? unwrap(org.listUserInvitations()).catch(() => []) : [],
        withSession ? fetchSession() : null
      ])
      // 활성 조직에서 나갔거나 내보내졌으면 남은 첫 조직으로
      let current = full
      const first = list?.[0]
      if (!current && first) {
        await unwrap(org.setActive({ organizationId: first.id }))
        current = await unwrap(org.getFullOrganization())
        await fetchSession()
      }
      // 읽는 동안 로그아웃했거나 계정이 바뀌었으면 버림
      if (user.value?.id !== userId) return
      state.value = {
        userId,
        organizations: (list ?? []) as OrganizationItem[],
        active: (current ?? null) as OrganizationState['active'],
        received: (receivedList ?? []) as OrganizationInvitation[]
      }
    } finally {
      loading.value = false
    }
  }

  /** 동작 후 목록을 다시 읽음 (activeChanged: 세션의 activeOrganizationId 도 다시 읽음) */
  async function run<T>(request: Promise<T>, activeChanged = false) {
    const result = await request
    await refresh(activeChanged)
    return result
  }

  /** 조직 만들기 → 바로 활성 조직으로 (slug 가 없으면 이름 + 임의 문자) */
  function create(input: { name: string, slug?: string, logo?: string }) {
    const name = input.name.trim()
    const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 32)
    const slug = input.slug?.trim() || `${base || 'org'}-${Math.random().toString(36).slice(2, 8)}`
    return run(unwrap(authState.client.organization.create({ name, slug, logo: input.logo, keepCurrentActiveOrganization: false })), true)
  }

  function setActive(organizationId: string) {
    return run(unwrap(authState.client.organization.setActive({ organizationId })), true)
  }

  function update(data: { name?: string, slug?: string, logo?: string }) {
    return run(unwrap(authState.client.organization.update({ data, organizationId: active.value?.id })))
  }

  function invite(email: string, role: Exclude<OrganizationRole, 'owner'> = 'member') {
    return run(unwrap(authState.client.organization.inviteMember({ email: email.trim(), role, organizationId: active.value?.id })))
  }

  function accept(invitationId: string) {
    return run(unwrap(authState.client.organization.acceptInvitation({ invitationId })), true)
  }

  function reject(invitationId: string) {
    return run(unwrap(authState.client.organization.rejectInvitation({ invitationId })))
  }

  function cancel(invitationId: string) {
    return run(unwrap(authState.client.organization.cancelInvitation({ invitationId })))
  }

  /** 멤버 내보내기 (memberId 또는 이메일) */
  function removeMember(memberIdOrEmail: string) {
    return run(unwrap(authState.client.organization.removeMember({ memberIdOrEmail, organizationId: active.value?.id })))
  }

  function updateMemberRole(memberId: string, role: OrganizationRole) {
    return run(unwrap(authState.client.organization.updateMemberRole({ memberId, role, organizationId: active.value?.id })))
  }

  /** 활성 조직에서 나가기 */
  function leave() {
    const organizationId = active.value?.id
    if (!organizationId) return Promise.resolve()
    return run(unwrap(authState.client.organization.leave({ organizationId })), true)
  }

  return {
    enabled,
    loading: readonly(loading),
    loaded,
    organizations,
    active,
    members,
    invitations,
    received,
    myRole,
    canManage,
    canCreate,
    load,
    refresh,
    create,
    setActive,
    update,
    invite,
    accept,
    reject,
    cancel,
    removeMember,
    updateMemberRole,
    leave
  }
}
