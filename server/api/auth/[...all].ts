// Better Auth 의 모든 엔드포인트 (/api/auth/*): 로그인, 콜백, 세션, 로그아웃
export default defineEventHandler(event => serverAuth().handler(toWebRequest(event)))
