<script setup lang="ts">
// 데모: 휴대폰 "공유" 로 받은 내용 (app.config 의 site.manifest.shareTarget → /share?title=&text=&url=)
// - 설치된 앱에서만 공유 목록에 나타남 (안드로이드 Chrome 등)
// - 앱마다 url 을 text 안에 넣어 보내기도 함 → text 에서 주소를 찾아 함께 씀
definePageMeta({ panels: { right: false } })

const route = useRoute()
const query = (key: string) => {
  const value = route.query[key]
  return (Array.isArray(value) ? value[0] : value) ?? ''
}

const title = computed(() => query('title'))
const text = computed(() => query('text'))
const url = computed(() => query('url') || text.value.match(/https?:\/\/\S+/)?.[0] || '')
const received = computed(() => Boolean(title.value || text.value || url.value))
</script>

<template>
  <div class="mx-auto flex max-w-2xl flex-col gap-6 p-4">
    <GBlockSection
      :title="$t('demo.share.title')"
      :description="$t('demo.share.description')"
      icon="i-lucide-share-2"
      divided
    >
      <template v-if="received">
        <GBlockSettingRow :label="$t('demo.share.fieldTitle')" stacked>
          {{ title || '-' }}
        </GBlockSettingRow>
        <GBlockSettingRow :label="$t('demo.share.fieldText')" stacked>
          <p class="whitespace-pre-line break-keep wrap-break-word">
            {{ text || '-' }}
          </p>
        </GBlockSettingRow>
        <GBlockSettingRow :label="$t('demo.share.fieldUrl')" stacked>
          <ULink
            v-if="url"
            :to="url"
            target="_blank"
            class="break-all text-primary"
          >
            {{ url }}
          </ULink>
          <span v-else>-</span>
        </GBlockSettingRow>
      </template>
      <UEmpty
        v-else
        icon="i-lucide-inbox"
        :title="$t('demo.share.emptyTitle')"
        :description="$t('demo.share.emptyDescription')"
        :actions="[{ label: $t('demo.share.tryIt'), to: '/share?title=Nuxt&text=Nuxt%20docs&url=https://nuxt.com' }]"
      />
    </GBlockSection>
  </div>
</template>
