/** 날짜로 바꿀 수 있는 값 (Date, ISO 문자열, timestamp). 비었거나 잘못된 값이면 '' */
export type DateInput = Date | string | number | null | undefined

/**
 * 화면 언어(i18n)를 따르는 날짜·숫자 형식
 *   const f = useFormat()
 *   f.date(row.createdAt)      // 2026. 12. 14. / Dec 14, 2026
 *   f.dateTime(row.createdAt)  // 2026. 12. 14. 오후 3:20 / Dec 14, 2026, 3:20 PM
 *   f.time(row.createdAt)      // 오후 3:20 / 3:20 PM
 *   f.relative(row.createdAt)  // 3분 전 / 3 minutes ago
 *   f.number(1234.5)           // 1,234.5
 *   f.bytes(1536000)           // 1.5 MB
 * - toLocaleString() 은 브라우저 언어를 따라서 화면 언어와 어긋날 수 있음 → 이것을 사용
 * - 형식을 바꾸려면 두번째 인자로 Intl 옵션: f.date(v, { dateStyle: 'long' })
 * - 시간대는 실행 환경 기준 (SSR 은 서버, 브라우저는 사용자). 화면에서는 GTime 을 쓰면 브라우저 기준으로 맞춰짐
 */
export function useFormat() {
  const { locale, localeProperties } = useI18n()
  // Intl 에 넘길 언어 태그 (ko-KR 등, 없으면 ko)
  const tag = computed(() => localeProperties.value.language || locale.value)

  const toDate = (value: DateInput): Date | null => {
    if (value === null || value === undefined || value === '') return null
    const d = value instanceof Date ? value : new Date(value)
    return Number.isNaN(d.getTime()) ? null : d
  }

  const dateFormat = (defaults: Intl.DateTimeFormatOptions) =>
    (value: DateInput, options?: Intl.DateTimeFormatOptions) => {
      const d = toDate(value)
      return d ? new Intl.DateTimeFormat(tag.value, { ...defaults, ...options }).format(d) : ''
    }

  const date = dateFormat({ dateStyle: 'medium' })
  const dateTime = dateFormat({ dateStyle: 'medium', timeStyle: 'short' })
  const time = dateFormat({ timeStyle: 'short' })

  // 큰 단위부터: 차이가 그 단위 이상이면 그 단위로 ("2일 전")
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 365 * 24 * 3600],
    ['month', 30 * 24 * 3600],
    ['week', 7 * 24 * 3600],
    ['day', 24 * 3600],
    ['hour', 3600],
    ['minute', 60]
  ]

  /** 지금 기준 상대 시간. 1분 미만은 "지금" / "now". now 를 주면 그 시각 기준 */
  const relative = (value: DateInput, now: number = Date.now()) => {
    const d = toDate(value)
    if (!d) return ''
    const seconds = (d.getTime() - now) / 1000
    const rtf = new Intl.RelativeTimeFormat(tag.value, { numeric: 'auto' })
    for (const [unit, size] of units) {
      if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit)
    }
    return rtf.format(0, 'second')
  }

  const number = (value: number | null | undefined, options?: Intl.NumberFormatOptions) =>
    value === null || value === undefined || Number.isNaN(value)
      ? ''
      : new Intl.NumberFormat(tag.value, options).format(value)

  /** 파일 크기 (1024 단위): 512 B, 1.5 MB */
  const bytes = (value: number | null | undefined, maximumFractionDigits = 1) => {
    if (value === null || value === undefined || Number.isNaN(value)) return ''
    // Intl 의 byte 단위는 언어마다 표기가 달라(ko: 512byte) 단위 글자는 고정
    const byteUnits = ['B', 'KB', 'MB', 'GB', 'TB']
    let size = Math.abs(value)
    let i = 0
    while (size >= 1024 && i < byteUnits.length - 1) {
      size /= 1024
      i++
    }
    const digits = i === 0 ? 0 : maximumFractionDigits
    return `${number(Math.sign(value) * size, { maximumFractionDigits: digits })} ${byteUnits[i]}`
  }

  return { date, dateTime, time, relative, number, bytes, toDate }
}
