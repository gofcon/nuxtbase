import type { H3Event } from 'h3'
import { betterAuth } from 'better-auth'
import type { BetterAuthOptions, BetterAuthPlugin } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { organization } from 'better-auth/plugins'
import * as schema from '../database/schema'

/**
 * Better Auth (서버)
 * - BETTER_AUTH_SECRET: 세션 서명 키 (필수, 앱마다 따로)
 * - BETTER_AUTH_URL: 앱 주소 (예: http://localhost:3000, https://app.example.com)
 * - BETTER_AUTH_TRUSTED_ORIGINS: BETTER_AUTH_URL 말고도 로그인 요청을 받을 주소 (쉼표로 구분, * 가능)
 *   개발 중(pnpm dev)에는 localhost / 127.0.0.1 의 모든 포트를 믿음
 * - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET: Google OAuth (app.config auth.providers 에 'google')
 *   리디렉션 URI: <BETTER_AUTH_URL>/api/auth/callback/google
 * - 로그인 방법 · 조직은 app.config 의 auth (providers, organization)
 * - 앱이 옵션을 더할 때: server/plugins 에서 defineNuxtbaseAuth({ ... }) (아래)
 */

/** 앱이 더하는 better-auth 옵션 + ready */
export interface NuxtbaseAuthOptions extends Partial<BetterAuthOptions> {
  /**
   * 세션 조회 · /api/auth/** 전에 먼저 끝나야 하는 일 (앱의 스키마 준비 등)
   * - better-auth 는 스키마 검사 실패를 프로세스가 끝날 때까지 기억함 → 새 열을 만드는 일은 여기서
   */
  ready?: () => Promise<unknown>
  /**
   * organization 플러그인 옵션 (app.config auth.organization.enabled 일 때)
   * - 예: 초대 메일 { sendInvitationEmail: async ({ email, id, organization }) => { ... } }
   * - organizationLimit 은 app.config auth.organization.limit 이 기본
   */
  organization?: OrganizationOptions
}

type OrganizationOptions = NonNullable<Parameters<typeof organization>[0]>

const extensions: NuxtbaseAuthOptions[] = []
let auth: ReturnType<typeof createAuth> | undefined
let readyPromise: Promise<void> | undefined

/**
 * 앱에서 better-auth 옵션 더하기 (server/plugins/auth.ts)
 *   export default defineNitroPlugin(() => {
 *     defineNuxtbaseAuth({
 *       user: { additionalFields: { plan: { type: 'string', required: false, input: false } } },
 *       databaseHooks: { user: { create: { after: async user => { ... } } } },
 *       ready: () => prepareAppSchema()
 *     })
 *   })
 * - plugins · trustedOrigins 는 이어 붙이고, user.additionalFields 는 합치고, databaseHooks 는 layer 것 다음에 실행
 * - database 를 주면 layer 의 drizzle 연결 대신 그것을 씀 (예: kysely)
 * - 나머지 값(emailAndPassword, socialProviders, session 등)은 앱 값이 이김
 */
export function defineNuxtbaseAuth(options: NuxtbaseAuthOptions) {
  extensions.push(options)
  auth = undefined
  readyPromise = undefined
}

/** defineNuxtbaseAuth 의 ready 를 모두 기다림 (한 번 성공하면 다시 하지 않음) */
export function authReady() {
  readyPromise ??= Promise.all(extensions.map(option => option.ready?.()))
    .then(() => undefined)
    .catch((err) => {
      readyPromise = undefined
      throw err
    })
  return readyPromise
}

type Hook = (data: unknown, context?: unknown) => unknown
type HookTree = Record<string, Record<string, Record<string, Hook | undefined> | undefined> | undefined>

/**
 * databaseHooks 합치기: 같은 자리(user.create.before 등)에 둘 다 있으면 차례로 실행
 * - before: 앞 hook 이 false 를 돌려주면 멈춤, { data } 를 돌려주면 다음 hook 에 바뀐 data 를 넘김
 */
function composeHooks(first?: BetterAuthOptions['databaseHooks'], second?: BetterAuthOptions['databaseHooks']) {
  if (!first) return second
  if (!second) return first
  const a = first as HookTree
  const b = second as HookTree
  const result: HookTree = {}
  for (const model of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const ops: Record<string, Record<string, Hook | undefined>> = {}
    for (const op of new Set([...Object.keys(a[model] ?? {}), ...Object.keys(b[model] ?? {})])) {
      const x = a[model]?.[op] ?? {}
      const y = b[model]?.[op] ?? {}
      const phases: Record<string, Hook | undefined> = {}
      for (const phase of new Set([...Object.keys(x), ...Object.keys(y)])) {
        const f = x[phase]
        const g = y[phase]
        if (!f || !g) {
          phases[phase] = f ?? g
          continue
        }
        phases[phase] = phase === 'before'
          ? async (data, context) => {
            const r1 = await f(data, context)
            if (r1 === false) return false
            const next = (r1 as { data?: unknown } | undefined)?.data ?? data
            const r2 = await g(next, context)
            if (r2 === false) return false
            return r2 ?? (r1 as { data?: unknown } | undefined) ?? undefined
          }
          : async (data, context) => {
            await f(data, context)
            await g(data, context)
          }
      }
      ops[op] = phases
    }
    result[model] = ops
  }
  return result as BetterAuthOptions['databaseHooks']
}

function mergeOptions(base: BetterAuthOptions, extra: NuxtbaseAuthOptions): BetterAuthOptions {
  const { plugins, user, databaseHooks, trustedOrigins, ready: _ready, organization: _organization, ...rest } = extra
  return {
    ...base,
    ...rest,
    plugins: [...(base.plugins ?? []), ...(plugins ?? [])],
    user: user
      ? { ...base.user, ...user, additionalFields: { ...base.user?.additionalFields, ...user.additionalFields } }
      : base.user,
    trustedOrigins: Array.isArray(base.trustedOrigins) && Array.isArray(trustedOrigins)
      ? [...base.trustedOrigins, ...trustedOrigins]
      : trustedOrigins ?? base.trustedOrigins,
    databaseHooks: composeHooks(base.databaseHooks, databaseHooks)
  }
}

function createAuth() {
  const { auth: config } = useAppConfig()
  const providers = config.providers ?? ['google']
  const org = config.organization
  const googleId = process.env.GOOGLE_CLIENT_ID
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET
  const organizationOptions: OrganizationOptions = Object.assign({ organizationLimit: org?.limit }, ...extensions.map(e => e.organization ?? {}))
  const plugins: BetterAuthPlugin[] = org?.enabled ? [organization(organizationOptions)] : []

  const base: BetterAuthOptions = {
    trustedOrigins: trustedOrigins(),
    emailAndPassword: { enabled: providers.includes('email') },
    socialProviders: providers.includes('google') && googleId && googleSecret
      ? {
          google: {
            clientId: googleId,
            clientSecret: googleSecret,
            // 로그아웃 뒤 다시 로그인할 때 계정 선택 화면을 띄움
            prompt: 'select_account'
          }
        }
      : {},
    user: {
      additionalFields: {
        // 개인 색 (#rrggbb). PUT /api/nuxtbase/user/color 로만 바꿈 (input: false → 가입 · 수정 요청으로는 못 바꿈)
        color: { type: 'string', required: false, input: false }
      }
    },
    plugins,
    databaseHooks: org?.enabled ? organizationHooks(org.autoPersonalOrg) : undefined
  }

  const options = extensions.reduce(mergeOptions, base)
  // 앱이 database 를 주지 않았을 때만 layer 의 drizzle 연결을 만듦
  if (!options.database) {
    options.database = drizzleAdapter(useDB(), { provider: 'sqlite', schema })
    // 관련 테이블(세션 + 사용자, 조직 + 멤버 + 초대)을 쿼리 하나로 읽음 (schema.ts 의 relations).
    // 끄면 쿼리를 차례로 여러 번 보내서 원격 DB(Turso)에서 왕복 시간만큼 느려짐
    options.advanced = { ...options.advanced, database: { joins: true, ...options.advanced?.database } }
  }
  return betterAuth(options)
}

/** BETTER_AUTH_URL 말고 믿을 주소: env 목록 + 개발 중에는 localhost 모든 포트 */
function trustedOrigins() {
  const list = (process.env.BETTER_AUTH_TRUSTED_ORIGINS ?? '').split(',').map(v => v.trim()).filter(Boolean)
  if (import.meta.dev) list.push('http://localhost:*', 'http://127.0.0.1:*')
  return list
}

/** 조직 켜짐: 가입하면 개인 조직, 세션을 만들 때 활성 조직 지정 */
function organizationHooks(autoPersonalOrg: boolean): BetterAuthOptions['databaseHooks'] {
  return {
    user: {
      create: {
        after: async (user) => {
          if (!autoPersonalOrg) return
          await ensurePersonalOrganization(user, true).catch((err) => {
            console.warn('[nuxtbase] 개인 조직 만들기 실패:', err)
          })
        }
      }
    },
    session: {
      create: {
        before: async (session) => {
          if ((session as { activeOrganizationId?: string | null }).activeOrganizationId) return
          try {
            const ctx = await serverAuth().$context
            const user = await ctx.internalAdapter.findUserById(session.userId)
            if (!user) return
            const activeOrganizationId = await ensurePersonalOrganization(user, autoPersonalOrg)
            if (activeOrganizationId) return { data: { ...session, activeOrganizationId } }
          } catch (err) {
            console.warn('[nuxtbase] 활성 조직 지정 실패:', err)
          }
        }
      }
    }
  }
}

export function serverAuth() {
  auth ??= createAuth()
  return auth
}

/** 세션의 사용자 (better-auth 기본 + layer 추가 필드) */
export type NuxtbaseUser = {
  id: string
  name: string
  email: string
  emailVerified: boolean
  image?: string | null
  color?: string | null
  createdAt: Date
  updatedAt: Date
}

export type NuxtbaseSession = {
  session: { id: string, userId: string, expiresAt: Date, token: string, activeOrganizationId?: string | null }
  user: NuxtbaseUser
}

declare module 'h3' {
  interface H3EventContext {
    /** 이 요청에서 이미 읽은 로그인 정보 (요청당 한 번만 조회). 없으면 null */
    nuxtbaseSession?: NuxtbaseSession | null
  }
}

/** 현재 요청의 로그인 정보 (없으면 null). 같은 요청에서 다시 부르면 처음 읽은 값을 씀 */
export async function getAuthSession(event: H3Event): Promise<NuxtbaseSession | null> {
  if (event.context.nuxtbaseSession !== undefined) return event.context.nuxtbaseSession
  await authReady()
  const session = await serverAuth().api.getSession({ headers: event.headers })
  event.context.nuxtbaseSession = (session as NuxtbaseSession | null) ?? null
  return event.context.nuxtbaseSession
}

/** 로그인 필수: 로그인 안 했으면 401 (data.code = 'UNAUTHORIZED'), 했으면 로그인 정보 */
export async function requireAuthSession(event: H3Event): Promise<NuxtbaseSession> {
  const session = await getAuthSession(event)
  if (!session) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized', data: { code: 'UNAUTHORIZED' } })
  }
  return session
}

/** 로그인 필수 API: 로그인 안 했으면 401, 했으면 사용자 */
export async function requireUser(event: H3Event) {
  return (await requireAuthSession(event)).user
}
