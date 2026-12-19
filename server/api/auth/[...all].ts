// Better Auth 의 모든 엔드포인트 (/api/auth/*): 로그인, 콜백, 세션, 로그아웃, 조직
// - 앱의 준비 작업(defineNuxtbaseAuth 의 ready)이 끝난 뒤에 처리
export default defineEventHandler(async (event) => {
  await authReady()
  return serverAuth().handler(toWebRequest(event))
})
