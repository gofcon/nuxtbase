import { createHash } from 'node:crypto'
import type { H3Event } from 'h3'
import { and, asc, eq } from 'drizzle-orm'

/**
 * 조직 · 멤버 (better-auth organization 플러그인, app.config auth.organization.enabled)
 * - 조직 만들기 · 초대 · 멤버 관리는 better-auth API (/api/auth/organization/*) 를 그대로 씀
 * - 여기는 layer 가 더하는 것: 개인 조직 자동 생성, 역할 검사 helper
 */

export type OrganizationRole = 'owner' | 'admin' | 'member'

export interface PersonalOrganizationUser {
  id: string
  name?: string | null
  email?: string | null
}

/**
 * 사용자의 개인 조직 id · slug (같은 사용자는 항상 같은 값 → 동시에 두 번 불려도 하나만 생김)
 */
export function personalOrganizationSpec(user: PersonalOrganizationUser) {
  const hash = createHash('sha256').update(`nuxtbase-personal-org:${user.id}`).digest('hex').slice(0, 16)
  const display = user.name?.trim() || user.email?.split('@')[0]?.trim() || ''
  const template = useAppConfig().auth.organization?.personalOrgName || '{name}'
  return {
    id: `org_personal_${hash}`,
    memberId: `mem_personal_${hash}`,
    name: display ? template.replace('{name}', display) : 'Personal',
    slug: `personal-${hash.slice(0, 12)}`,
    metadata: JSON.stringify({ isDefault: true })
  }
}

/**
 * 사용자의 첫 조직 id. 조직이 하나도 없고 create 가 true 면 개인 조직을 만들어 그 id
 * - 이미 조직이 있으면 새로 만들지 않음 (가장 먼저 가입한 조직)
 */
export async function ensurePersonalOrganization(user: PersonalOrganizationUser, create = true): Promise<string | null> {
  const db = useDB()
  const { member, organization } = schema
  const existing = await db.select({ organizationId: member.organizationId })
    .from(member)
    .where(eq(member.userId, user.id))
    .orderBy(asc(member.createdAt))
    .limit(1)
  if (existing[0]) return existing[0].organizationId
  if (!create) return null

  const spec = personalOrganizationSpec(user)
  const now = new Date()
  await db.batch([
    db.insert(organization)
      .values({ id: spec.id, name: spec.name, slug: spec.slug, createdAt: now, metadata: spec.metadata })
      .onConflictDoNothing(),
    db.insert(member)
      .values({ id: spec.memberId, organizationId: spec.id, userId: user.id, role: 'owner', createdAt: now })
      .onConflictDoNothing()
  ])
  return spec.id
}

/** 조직에서 사용자의 역할 (멤버가 아니면 null) */
export async function getOrganizationRole(userId: string, organizationId?: string | null): Promise<OrganizationRole | null> {
  if (!userId || !organizationId) return null
  const rows = await useDB().select({ role: schema.member.role })
    .from(schema.member)
    .where(and(eq(schema.member.organizationId, organizationId), eq(schema.member.userId, userId)))
    .limit(1)
  return (rows[0]?.role as OrganizationRole | undefined) ?? null
}

/**
 * 로그인 + 활성 조직 멤버 필수 (roles 를 주면 그 역할만)
 * - 로그인 안 함 401, 활성 조직 없음 400, 멤버가 아니거나 역할이 안 맞으면 403
 *   const { session, organizationId, role } = await requireOrganizationMember(event, ['owner', 'admin'])
 */
export async function requireOrganizationMember(event: H3Event, roles?: OrganizationRole[]) {
  const session = await requireAuthSession(event)
  const organizationId = session.session.activeOrganizationId
  if (!organizationId) {
    throw createError({ statusCode: 400, statusMessage: 'No active organization', data: { code: 'NO_ACTIVE_ORGANIZATION' } })
  }
  const role = await getOrganizationRole(session.user.id, organizationId)
  if (!role || (roles && !roles.includes(role))) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden', data: { code: 'FORBIDDEN' } })
  }
  return { session, organizationId, role }
}
