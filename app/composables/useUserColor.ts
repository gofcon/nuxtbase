/** 개인 색 프리셋 (app.config personalColor.presets) */
export interface PersonalColorPreset {
  id: string
  color: string
}

/**
 * 내 개인 색 (사용자마다 하나, 서버 user.color)
 * - color: 지금 색 (#rrggbb). 저장한 값 → 세션 user.color → app.config personalColor.default
 * - presetId: color 와 같은 프리셋 id (프리셋에 없는 색이면 'custom')
 * - setColor(idOrHex): 프리셋 id 또는 HEX 저장 → 세션을 다시 읽음. 실패하면 원래 색으로 돌아가고 오류를 던짐
 */
export function useUserColor() {
  const { personalColor } = useAppConfig()
  const { user, fetchSession } = useAuth()
  // 저장 직후 세션을 다시 받기 전까지 바로 보이게
  const pending = useState<string | null>('nuxtbase-user-color', () => null)
  const saving = useState('nuxtbase-user-color-saving', () => false)

  const presets = computed<PersonalColorPreset[]>(() => personalColor.presets)
  const color = computed(() => resolvePersonalColor([pending.value, user.value?.color], personalColor.default))
  const presetId = computed(() => presets.value.find(p => p.color.toLowerCase() === color.value)?.id ?? 'custom')

  async function setColor(idOrHex: string) {
    const hex = presets.value.find(p => p.id === idOrHex)?.color ?? idOrHex
    if (!isHexColor(hex)) throw new Error(`Invalid color: ${idOrHex}`)
    const previous = pending.value
    pending.value = hex.toLowerCase()
    saving.value = true
    try {
      await $fetch('/api/nuxtbase/user/color', { method: 'PUT', body: { color: pending.value } })
      await fetchSession()
      pending.value = null
    } catch (err) {
      pending.value = previous
      throw err
    } finally {
      saving.value = false
    }
  }

  return { color, presetId, presets, saving: readonly(saving), setColor }
}
