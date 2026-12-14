<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import type { MenuData } from '../../composables/useMenu'

/**
 * sidebar 메뉴 (앱 공통)
 * - 데이터: app/data/menus/sidebar.json (useMenu) 또는 items prop
 * - 그룹: 배열의 배열이면 그룹 사이에 구분선, { "type": "label" } 항목은 그룹 제목
 * - 현재 페이지 강조: 항목의 to 와 현재 경로가 같으면 자동 강조
 * - collapsed: 아이콘만 표시, 마우스를 올리면 tooltip, 하위 메뉴는 popover
 * - 검색: 이름으로 필터 (하위 메뉴까지), 결과가 있는 그룹은 펼친 상태로 표시
 */
const props = withDefaults(defineProps<{
  items?: MenuData
  collapsed?: boolean
  /** 검색 입력 표시 (기본: app.config.sidebar.search) */
  search?: boolean
}>(), {
  items: undefined,
  collapsed: false,
  search: undefined
})

const appConfig = useAppConfig()
const sidebarMenu = useMenu('sidebar')

const source = computed<NavigationMenuItem[][]>(() => {
  const data = props.items ?? sidebarMenu.value ?? []
  // 단일 배열이면 그룹 하나로 취급
  return (Array.isArray(data[0]) ? data : [data]) as NavigationMenuItem[][]
})

const showSearch = computed(() => (props.search ?? appConfig.sidebar.search) && !props.collapsed)
const query = ref('')

function filterItems(items: NavigationMenuItem[], q: string): NavigationMenuItem[] {
  const result: NavigationMenuItem[] = []
  for (const item of items) {
    if (item.type === 'label') continue
    const selfMatch = String(item.label ?? '').toLowerCase().includes(q)
    const children = item.children ? filterItems(item.children, q) : []
    if (selfMatch) {
      result.push({ ...item, defaultOpen: true })
    } else if (children.length) {
      result.push({ ...item, children, defaultOpen: true })
    }
  }
  return result
}

// 검색창이 보일 때만 필터 적용 (아이콘 모드에서는 검색창이 숨겨지므로 전체 메뉴)
const activeQuery = computed(() => showSearch.value ? query.value.trim().toLowerCase() : '')

const menuItems = computed<NavigationMenuItem[][]>(() => {
  const q = activeQuery.value
  if (!q) return source.value
  return source.value.map(group => filterItems(group, q)).filter(group => group.length)
})

const isEmpty = computed(() => menuItems.value.every(group => group.length === 0))
</script>

<template>
  <div class="flex flex-col gap-2">
    <UInput
      v-if="showSearch"
      v-model="query"
      icon="i-lucide-search"
      :placeholder="$t('nuxtbase.menu.search')"
      size="sm"
      variant="soft"
      class="w-full"
    >
      <template v-if="query" #trailing>
        <UButton
          icon="i-lucide-x"
          color="neutral"
          variant="link"
          size="xs"
          :aria-label="$t('nuxtbase.menu.clearSearch')"
          @click="query = ''"
        />
      </template>
    </UInput>

    <!-- 검색 결과가 바뀌면 defaultOpen 이 다시 적용되도록 key 로 다시 그림 -->
    <UNavigationMenu
      :key="activeQuery"
      :items="menuItems"
      orientation="vertical"
      :collapsed="collapsed"
      tooltip
      popover
      highlight
      :ui="{ separator: 'my-1.5', link: collapsed ? 'justify-center' : undefined }"
    />

    <p v-if="isEmpty && activeQuery" class="px-2.5 py-1.5 text-sm text-muted">
      {{ $t('nuxtbase.menu.noResults') }}
    </p>
  </div>
</template>
