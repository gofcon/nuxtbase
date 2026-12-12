import type { H3Event } from 'h3'
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import * as schema from '../database/schema'

/**
 * Better Auth (서버)
 * - BETTER_AUTH_SECRET: 세션 서명 키 (필수, 앱마다 따로)
 * - BETTER_AUTH_URL: 앱 주소 (예: http://localhost:3000, https://app.example.com)
 * - GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET: Google OAuth
 *   리디렉션 URI: <BETTER_AUTH_URL>/api/auth/callback/google
 */
function createAuth() {
  const googleId = process.env.GOOGLE_CLIENT_ID
  const googleSecret = process.env.GOOGLE_CLIENT_SECRET

  return betterAuth({
    database: drizzleAdapter(useDB(), { provider: 'sqlite', schema }),
    socialProviders: googleId && googleSecret
      ? { google: { clientId: googleId, clientSecret: googleSecret } }
      : {}
  })
}

let auth: ReturnType<typeof createAuth> | undefined

export function serverAuth() {
  auth ??= createAuth()
  return auth
}

/** 현재 요청의 로그인 정보 (없으면 null) */
export function getAuthSession(event: H3Event) {
  return serverAuth().api.getSession({ headers: event.headers })
}

/** 로그인 필수 API: 로그인 안 했으면 401, 했으면 사용자 반환 */
export async function requireUser(event: H3Event) {
  const session = await getAuthSession(event)
  if (!session) throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  return session.user
}
