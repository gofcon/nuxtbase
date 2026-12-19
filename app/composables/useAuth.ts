import type { Session, User } from 'better-auth'
import { createAuthClient } from 'better-auth/vue'
import { organizationClient } from 'better-auth/client/plugins'

/** 세션의 사용자 (better-auth 기본 + layer 추가 필드). 앱의 추가 필드는 [key: string] 으로 읽음 */
export interface AuthUser extends User {
  /** 개인 색 (#rrggbb). 없으면 app.config personalColor.default */
  color?: string | null
  [key: string]: unknown
}

export interface AuthSession {
  session: Session & { activeOrganizationId?: string | null }
  user: AuthUser
}

function createClient() {
  // organization 플러그인 client 는 항상 붙임 (조직이 꺼져 있으면 해당 요청만 404)
  return createAuthClient({ plugins: [organizationClient()] })
}

export type NuxtbaseAuthClient = ReturnType<typeof createClient>

// 브라우저에서 쓰는 Better Auth client (앱 전체에 하나)
let client: NuxtbaseAuthClient | undefined
function authClient() {
  client ??= createClient()
  return client
}

/** better-auth 오류 → Error (message 가 있는 값) */
function toAuthError(error: { message?: string, code?: string, status?: number }) {
  return Object.assign(new Error(error.message || error.code || 'Auth error'), { code: error.code, statusCode: error.status })
}

/**
 * 로그인 상태 (앱 전체 공유)
 * - session/user: plugins/auth.ts 가 처음 한 번 서버에서 읽고, 클라이언트는 그 값을 이어 받음
 * - signIn('google'): Google 로그인 페이지로 이동, 끝나면 redirect 경로로 돌아옴
 * - signInEmail / signUpEmail: 이메일 · 비밀번호 (app.config auth.providers 에 'email')
 * - client: better-auth client 그대로 (조직: client.organization.*). 브라우저에서만 사용
 */
export function useAuth() {
  const session = useState<AuthSession | null>('auth-session', () => null)
  const user = computed(() => session.value?.user ?? null)
  const loggedIn = computed(() => !!session.value)
  const appConfig = useAppConfig()
  // 서버에서는 요청의 cookie 를 그대로 넘겨 세션을 읽음
  const requestFetch = useRequestFetch()

  async function fetchSession() {
    session.value = await requestFetch<AuthSession | null>('/api/auth/get-session', {
      // 저장 직후 다시 읽을 때 캐시된 값이 오지 않게
      query: { disableCookieCache: true }
    }).catch(() => null)
    return session.value
  }

  async function signIn(provider: 'google', redirect?: string) {
    const callbackURL = redirect || appConfig.auth.home
    const { error } = await authClient().signIn.social({
      provider,
      callbackURL,
      errorCallbackURL: appConfig.auth.loginPath
    })
    if (error) throw toAuthError(error)
  }

  /** 이메일 로그인 → 세션을 읽음 (이동은 부른 쪽에서) */
  async function signInEmail(input: { email: string, password: string, rememberMe?: boolean }) {
    const { error } = await authClient().signIn.email(input)
    if (error) throw toAuthError(error)
    await fetchSession()
  }

  /** 이메일 가입 (가입하면 바로 로그인) → 세션을 읽음 */
  async function signUpEmail(input: { name: string, email: string, password: string }) {
    const { error } = await authClient().signUp.email(input)
    if (error) throw toAuthError(error)
    await fetchSession()
  }

  async function signOut() {
    await authClient().signOut()
    session.value = null
    await navigateTo(appConfig.auth.loginPath)
  }

  return {
    session,
    user,
    loggedIn,
    fetchSession,
    signIn,
    signInEmail,
    signUpEmail,
    signOut,
    get client() {
      return authClient()
    }
  }
}
