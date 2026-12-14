<script setup lang="ts">
// 화면 골격: header / main(layout + page) / footer
// - header 는 layout 이 바뀌어도 다시 만들어지지 않음 (메뉴·컨트롤러 상태 유지, #header-actions 대상 유지)
// - 패널 layout(default/workspace)은 루트에 data-app-fixed 를 달아 화면 높이에 고정, 그 외(landing)는 문서 스크롤
// - header/footer 숨김: definePageMeta({ header: false, footer: false }) (예: /login)
// - 앱은 이 파일을 덮어쓰지 않는 것을 권장 (덮어쓰면 layer 의 수정이 반영되지 않음)
//   공통 모달 등은 AppOverlays.vue, 앱 시작 시 동작은 plugin 으로
useSiteHead()
const uiLocale = useUiLocale()

const route = useRoute()
</script>

<template>
  <UApp :locale="uiLocale">
    <div class="flex min-h-dvh flex-col has-data-app-fixed:h-dvh has-data-app-fixed:overflow-hidden">
      <AppHeader v-if="route.meta.header !== false" class="shrink-0" />

      <!-- min-h-0: UMain 기본 min-h(100vh - header)를 없애고 flex-1 로 남은 높이만 채움 (footer 만큼 넘치지 않게)
           overflow-hidden 은 고정 패널 layout 일 때만 (landing 의 sticky 요소가 깨지지 않게) -->
      <UMain class="flex min-h-0 flex-1 flex-col has-data-app-fixed:overflow-hidden">
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
      </UMain>

      <AppFooter v-if="route.meta.footer !== false" class="shrink-0" />
    </div>

    <!-- 앱 공통 모달 등: 앱에서 AppOverlays.vue 로 덮어씀 -->
    <AppOverlays />
  </UApp>
</template>
