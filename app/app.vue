<script setup lang="ts">
// 화면 골격: header / main(layout + page) / footer
// - header 는 layout 이 바뀌어도 다시 만들어지지 않음 (메뉴·컨트롤러 상태 유지, #header-actions 대상 유지)
// - 패널 layout(default/workspace)은 루트에 data-app-fixed 를 달아 화면 높이에 고정, 그 외(landing)는 문서 스크롤
// - header/footer 숨김: definePageMeta({ header: false, footer: false }) (예: /login)
useSiteHead()

const route = useRoute()
</script>

<template>
  <UApp>
    <div class="flex min-h-dvh flex-col has-data-app-fixed:h-dvh">
      <AppHeader v-if="route.meta.header !== false" />

      <!-- min-h-0: UMain 기본 min-h(100vh - header)를 없애고 flex-1 로 남은 높이만 채움 (footer 만큼 넘치지 않게) -->
      <UMain class="flex min-h-0 flex-1 flex-col">
        <NuxtLayout>
          <NuxtPage />
        </NuxtLayout>
      </UMain>

      <AppFooter v-if="route.meta.footer !== false" />
    </div>
  </UApp>
</template>
