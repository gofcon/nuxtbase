<script setup lang="ts">
/**
 * left 패널 기본 내용: sidebar 틀 + sidebar 메뉴
 * - 앱에서 다른 내용이 필요하면 layout 의 #left 슬롯에 넣거나, 이 컴포넌트를 같은 이름으로 덮어씀
 * - desktop 에서 left 패널 폭이 app.config.sidebar.iconOnlyBelow 미만이면 아이콘만 표시
 */
const appConfig = useAppConfig()
const { isDesktop, leftWidth } = useAppPanels()

const collapsed = computed(() =>
  isDesktop.value
  && leftWidth.value != null
  && leftWidth.value < appConfig.sidebar.iconOnlyBelow
)
</script>

<template>
  <AppSidebar :collapsed="collapsed">
    <template #default="{ collapsed: iconOnly }">
      <AppSidebarMenu :collapsed="iconOnly" />
    </template>
  </AppSidebar>
</template>
