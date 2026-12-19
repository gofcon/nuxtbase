// 앱에서 layer 설정 덮어쓰기 예 (바꿀 항목만 적으면 나머지는 layer 값)
export default defineAppConfig({
  site: {
    manifest: {
      // 홈 화면 아이콘 아래 짧은 이름 (없으면 site.name)
      shortName: 'base',
      // 공유 목록에 나타나게: 공유한 내용이 /share?title=&text=&url= 로 열림 (pages/share.vue)
      shareTarget: {
        action: '/share',
        method: 'GET',
        params: { title: 'title', text: 'text', url: 'url' }
      }
    }
  },
  auth: {
    // 이메일 · 비밀번호 로그인도 켜기
    providers: ['google', 'email'],
    // 조직 · 멤버 켜기 (설정 페이지의 GBlockOrganization)
    organization: { enabled: true }
  }
})
