import { eq } from 'drizzle-orm'

/**
 * 내 개인 색 저장: PUT /api/nuxtbase/user/color { color: '#rrggbb' }
 * - 화면은 useUserColor().setColor() 로 부름 (저장 뒤 세션을 다시 읽음)
 */
export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const body = await readBody<{ color?: unknown }>(event)
  if (!isHexColor(body?.color)) {
    throw createError({ statusCode: 400, statusMessage: 'color must be #rrggbb', data: { code: 'INVALID_COLOR' } })
  }
  const color = body.color.trim().toLowerCase()
  await useDB().update(schema.user).set({ color, updatedAt: new Date() }).where(eq(schema.user.id, user.id))
  return { color }
})
