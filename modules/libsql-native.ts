import { createRequire } from 'node:module'
import { join } from 'node:path'
import { defineNuxtModule } from 'nuxt/kit'

/**
 * 배포 빌드에 libsql 네이티브 모듈(@libsql/win32-x64-msvc, @libsql/linux-x64-gnu 등)을 넣는 모듈
 * - libsql 은 실행 중에 이름을 만들어 부름 (require(`@libsql/${target}`)) → Nitro 가 찾지 못해 빌드에서 빠지고,
 *   서버가 "Cannot find module '@libsql/...'" 로 시작하지 못함
 * - 빌드하는 컴퓨터에 설치된 것만 넣음 → 빌드한 곳과 같은 OS 에서 실행해야 함 (Vercel 은 Linux 에서 빌드)
 */
export default defineNuxtModule({
  meta: { name: 'nuxtbase-libsql-native' },
  setup(_options, nuxt) {
    if (nuxt.options.dev) return
    const files = findNativeModules([join(nuxt.options.rootDir, 'package.json'), import.meta.url])
    nuxt.hook('nitro:config', (config) => {
      config.externals ??= {}
      config.externals.traceInclude = [...(config.externals.traceInclude ?? []), ...files]
    })
  }
})

/** 앱 → layer 순서로 @libsql/client 를 찾아, 그것이 쓰는 libsql 의 설치된 네이티브 모듈 경로 */
function findNativeModules(from: (string | URL)[]) {
  for (const base of from) {
    try {
      const client = createRequire(base).resolve('@libsql/client')
      const libsql = createRequire(createRequire(client).resolve('libsql'))
      const { optionalDependencies = {} } = libsql('./package.json') as { optionalDependencies?: Record<string, string> }
      return Object.keys(optionalDependencies).flatMap((name) => {
        try {
          return [libsql.resolve(name)]
        } catch {
          return [] // 다른 OS 용은 설치되지 않음
        }
      })
    } catch {
      // 여기서는 @libsql/client 를 찾을 수 없음 → 다음 위치
    }
  }
  return []
}
