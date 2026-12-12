import { defineConfig } from 'drizzle-kit'

// .env 읽기 (drizzle-kit 은 .env 를 자동으로 읽지 않음)
try {
  process.loadEnvFile()
} catch {
  // .env 없음
}

const url = process.env.DATABASE_URL || process.env.TURSO_DATABASE_URL || 'file:.data/auth.db'

// 테이블 생성/변경: pnpm db:push (DATABASE_URL 의 DB 에 server/database/schema.ts 를 반영)
export default defineConfig({
  schema: './server/database/schema.ts',
  out: './server/database/migrations',
  dialect: 'turso',
  dbCredentials: {
    url,
    authToken: process.env.DATABASE_AUTH_TOKEN || process.env.TURSO_AUTH_TOKEN
  }
})
