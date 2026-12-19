import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

/**
 * Better Auth 테이블 (drizzle)
 * - 열 이름은 better-auth 기본 이름(camelCase)과 같음 → 공식 문서 · CLI · 플러그인과 그대로 맞음
 *   규칙: better-auth 가 만드는 테이블 = camelCase, 앱이 만드는 테이블 = snake_case
 * - core: user, session, account, verification (+ user.color: 개인 색)
 * - organization 플러그인: organization, member, invitation (+ session.activeOrganizationId)
 *   app.config 의 auth.organization.enabled 가 false 여도 테이블은 있어도 됨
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
})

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
})

export const verification = sqliteTable('verification', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: integer('expiresAt', { mode: 'timestamp_ms' }).notNull(),
  createdAt: integer('createdAt', { mode: 'timestamp_ms' }).notNull(),
  updatedAt: integer('updatedAt', { mode: 'timestamp_ms' }).notNull()
})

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
})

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
})
