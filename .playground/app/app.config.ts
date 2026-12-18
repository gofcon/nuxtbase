// 앱에서 layer 설정 덮어쓰기 예 (바꿀 항목만 적으면 나머지는 layer 값)
export default defineAppConfig({
  site: {
    manifest: {
      // 홈 화면 아이콘 아래 짧은 이름 (없으면 site.name)
      shortName: 'base'
    }
  }
})
