import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { createClient } from '@libsql/client'
import { drizzle } from 'drizzle-orm/libsql'
import * as schema from '../database/schema'

/**
 * libsql DB (Drizzle)
 * - DATABASE_URL (또는 Vercel Turso 연동의 TURSO_DATABASE_URL)
 *   로컬: file:.data/auth.db (기본값, 앱 실행 폴더 기준) / 배포: libsql://<db>.turso.io
 * - DATABASE_AUTH_TOKEN (또는 TURSO_AUTH_TOKEN): Turso 토큰
 */
let db: ReturnType<typeof drizzle<typeof schema>> | undefined

export function useDB() {
  if (db) return db
  const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || 'file:.data/auth.db'
  const authToken = process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN
  // 로컬 파일 DB 는 폴더가 있어야 열림
  if (url.startsWith('file:')) mkdirSync(dirname(url.slice('file:'.length)), { recursive: true })
  db = drizzle(createClient({ url, authToken }), { schema })
  return db
}

export { schema }
