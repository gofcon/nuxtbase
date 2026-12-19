/**
 * /api/** 로그인 필수 (app.config auth.protectApi 가 true 일 때)
 * - 항상 공개: /api/auth/** (로그인), /api/_* (Nuxt 내부: _nuxt_icon 등)
 * - 그 밖의 공개 API: auth.publicApiRoutes
 *   '/api/health' 이 경로만 / '/api/public/**' 아래 전부 / { path: '/api/hook', methods: ['POST'] }
 * - 경로는 event.path 로 검사: 라우터가 실제로 매칭하는, 디코딩된 값
 *   (getRequestURL 은 원래 주소라 /%61pi/... 처럼 인코딩하면 검사를 피해 감)
 * - OPTIONS 도 검사함 (메서드를 정하지 않은 핸들러는 OPTIONS 로도 실행됨). CORS 가 필요하면 publicApiRoutes 에
 * - 확인한 로그인 정보는 이 요청에서 다시 쓰임 (requireUser / getAuthSession 이 다시 조회하지 않음)
 */
export default defineEventHandler(async (event) => {
  const { auth } = useAppConfig()
  if (!auth.protectApi) return
  const path = (event.path.split(/[?#]/)[0] ?? '').replace(/\/{2,}/g, '/')
  if (!path.startsWith('/api/')) return
  if (isPublicApiRoute(path, event.method, auth.publicApiRoutes)) return
  await requireAuthSession(event)
})
