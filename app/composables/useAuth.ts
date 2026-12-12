import type { Session, User } from 'better-auth'
import { createAuthClient } from 'better-auth/vue'

export interface AuthSession {
  session: Session
  user: User
}

// 브라우저에서만 쓰는 Better Auth client (로그인/로그아웃 요청)
let client: ReturnType<typeof createAuthClient> | undefined
function authClient() {
  client ??= createAuthClient()
  return client
}

/**
 * 로그인 상태 (앱 전체 공유)
 * - session/user: plugins/auth.ts 가 처음 한 번 서버에서 읽고, 클라이언트는 그 값을 이어 받음
 * - signIn('google'): Google 로그인 페이지로 이동, 끝나면 redirect 경로로 돌아옴
 */
export function useAuth() {
  const session = useState<AuthSession | null>('auth-session', () => null)
  const user = computed(() => session.value?.user ?? null)
  const loggedIn = computed(() => !!session.value)
  const appConfig = useAppConfig()
  // 서버에서는 요청의 cookie 를 그대로 넘겨 세션을 읽음
  const requestFetch = useRequestFetch()

  async function fetchSession() {
    session.value = await requestFetch<AuthSession | null>('/api/auth/get-session').catch(() => null)
    return session.value
  }

  async function signIn(provider: 'google', redirect?: string) {
    const callbackURL = redirect || appConfig.auth.home
    const { error } = await authClient().signIn.social({
      provider,
      callbackURL,
      errorCallbackURL: appConfig.auth.loginPath
    })
    if (error) throw error
  }

  async function signOut() {
    await authClient().signOut()
    session.value = null
    await navigateTo(appConfig.auth.loginPath)
  }

  return { session, user, loggedIn, fetchSession, signIn, signOut }
}
