import { relations } from 'drizzle-orm'
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

/**
 * Better Auth 테이블 (drizzle)
 * - 열 이름은 better-auth 기본 이름(camelCase)과 같음 → 공식 문서 · CLI · 플러그인과 그대로 맞음
 *   규칙: better-auth 가 만드는 테이블 = camelCase, 앱이 만드는 테이블 = snake_case
 * - core: user, session, account, verification (+ user.color: 개인 색)
 * - organization 플러그인: organization, member, invitation (+ session.activeOrganizationId)
 *   app.config 의 auth.organization.enabled 가 false 여도 테이블은 있어도 됨
 * - 인덱스: better-auth 가 자주 찾는 열 (세션 · 계정의 userId, 멤버 · 초대의 조직 · 사용자 · 이메일)
 * - 맨 아래 relations: better-auth 가 관련 테이블을 쿼리 하나로 읽을 때 씀 (utils/auth.ts 의 joins). DB 에는 영향 없음
 * - 테이블 생성 / 변경: pnpm db:push (DATABASE_URL 의 DB 에 반영)
 */
export const user = sqliteTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('emailVerified', { mode: 'boolean' }).notNull().default(false),
  image: text('image'),
  // 개인 색 (#rrggbb). PUT /api/nuxtbase/user/color 로만 바꿈
  color: text('color'),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
})

export const session = sqliteTable('session', {
  id: text('id').primaryKey(),
  expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull(),
  token: text('token').notNull().unique(),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull(),
  ipAddress: text('ipAddress'),
  userAgent: text('userAgent'),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  // organization 플러그인: 지금 고른 조직
  activeOrganizationId: text('activeOrganizationId')
}, table => [
  index('session_userId_idx').on(table.userId)
])

export const account = sqliteTable('account', {
  id: text('id').primaryKey(),
  accountId: text('accountId').notNull(),
  providerId: text('providerId').notNull(),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  accessToken: text('accessToken'),
  refreshToken: text('refreshToken'),
  idToken: text('idToken'),
  accessTokenExpiresAt: integer('accessTokenExpiresAt', { mode: 'timestamp_ms' }),
  refreshTokenExpiresAt: integer('refreshTokenExpiresAt', { mode: 'timestamp_ms' }),
  scope: text('scope'),
  password: text('password'),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
}, table => [
  index('account_userId_idx').on(table.userId)
])

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
}, table => [
  index('verification_identifier_idx').on(table.identifier)
])

export const organization = sqliteTable('organization', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  logo: text('logo'),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  // JSON 문자열 (개인 조직: {"isDefault":true})
  metadata: text('metadata')
})

export const member = sqliteTable('member', {
  id: text('id').primaryKey(),
  organizationId: text('organizationId').notNull().references(() => organization.id, { onDelete: 'cascade' }),
  userId: text('userId').notNull().references(() => user.id, { onDelete: 'cascade' }),
  // owner | admin | member
  role: text('role').notNull().default('member'),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull()
}, table => [
  index('member_userId_idx').on(table.userId),
  index('member_organizationId_idx').on(table.organizationId)
])

export const invitation = sqliteTable('invitation', {
  id: text('id').primaryKey(),
  organizationId: text('organizationId').notNull().references(() => organization.id, { onDelete: 'cascade' }),
  email: text('email').notNull(),
  role: text('role'),
  // pending | accepted | rejected | canceled
  status: text('status').notNull().default('pending'),
  expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  inviterId: text('inviterId').notNull().references(() => user.id, { onDelete: 'cascade' })
}, table => [
  index('invitation_organizationId_idx').on(table.organizationId),
  index('invitation_email_idx').on(table.email)
])

// 관계 이름은 better-auth drizzle adapter 규칙: 하나 = 모델 이름(user), 여러 개 = 모델 이름 + s(members)
export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  members: many(member),
  invitations: many(invitation)
}))

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] })
}))

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] })
}))

export const organizationRelations = relations(organization, ({ many }) => ({
  members: many(member),
  invitations: many(invitation)
}))

export const memberRelations = relations(member, ({ one }) => ({
  organization: one(organization, { fields: [member.organizationId], references: [organization.id] }),
  user: one(user, { fields: [member.userId], references: [user.id] })
}))

export const invitationRelations = relations(invitation, ({ one }) => ({
  organization: one(organization, { fields: [invitation.organizationId], references: [organization.id] }),
  user: one(user, { fields: [invitation.inviterId], references: [user.id] })
}))
