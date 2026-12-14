// @ts-check
// @nuxt/eslint 는 .playground 에서 등록 → 생성된 설정도 .playground/.nuxt 에 있음
import withNuxt from './.playground/.nuxt/eslint.config.mjs'

export default withNuxt({
  rules: {
    // 속성 3개까지는 한 줄 허용 (예: <div id="..." class="...">), 4개부터 속성마다 한 줄
    'vue/max-attributes-per-line': ['warn', { singleline: 3, multiline: 1 }]
  }
}, {
  // playground 의 페이지/layout 은 라우트 파일이라 한 단어 이름 허용 (index.vue, kics.vue)
  files: ['.playground/app/pages/**/*.vue', '.playground/app/layouts/**/*.vue'],
  rules: {
    'vue/multi-word-component-names': 'off'
  }
})
