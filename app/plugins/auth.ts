// 첫 요청(SSR)에서 로그인 상태를 한 번 읽음 → middleware/화면이 바로 사용
export default defineNuxtPlugin(async () => {
  const { session, fetchSession } = useAuth()
  if (import.meta.server || !session.value) await fetchSession()
})
