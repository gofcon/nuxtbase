import { existsSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { addTemplate, addTypeTemplate, defineNuxtModule, resolvePath } from 'nuxt/kit'

// Windows 경로도 import 문에서 쓸 수 있게 '/' 로 통일
const slash = (path: string) => path.replace(/\\/g, '/')

/**
 * 메뉴 데이터(JSON) 파일을 빌드 시 앱에 포함시키는 모듈 → useMenu(name) 으로 사용
 *
 * 파일을 찾는 순서 (name = header, sidebar, ...)
 *   1) nuxt.config 의 menus.<name> 에 지정한 경로 (앱 루트 기준 상대 경로 또는 '~/...' 별칭)
 *   2) 앱의 app/data/menus/<name>.json
 *   3) layer 의 app/data/menus/<name>.json (기본값)
 *
 * 앱 예시 (nuxt.config.ts)
 *   menus: { sidebar: './app/data/my-sidebar.json', admin: '~/data/admin-menu.json' }
 */
export interface MenusOptions {
  [name: string]: string
}

const MENU_DIR = 'data/menus'

export default defineNuxtModule<MenusOptions>({
  meta: { name: 'nuxtbase-menus', configKey: 'menus' },
  async setup(options, nuxt) {
    const files = new Map<string, string>()

    // layer 순서: [0] 이 앱, 뒤로 갈수록 기반 layer → 뒤에서부터 채워 앞(앱)이 덮어씀
    for (const layer of [...nuxt.options._layers].reverse()) {
      const dir = join(layer.config.srcDir, MENU_DIR)
      if (!existsSync(dir)) continue
      for (const file of readdirSync(dir)) {
        if (file.endsWith('.json')) files.set(file.slice(0, -5), slash(join(dir, file)))
      }
    }

    // nuxt.config 의 menus 에 지정한 경로가 최우선
    for (const [name, path] of Object.entries(options)) {
      if (typeof path !== 'string') continue
      const file = path.startsWith('.') ? resolve(nuxt.options.rootDir, path) : await resolvePath(path)
      if (!existsSync(file)) {
        throw new Error(`[nuxtbase-menus] menus.${name} 파일이 없습니다: ${file}`)
      }
      files.set(name, slash(file))
    }

    const entries = [...files.entries()]

    addTemplate({
      filename: 'nuxtbase/menus.mjs',
      write: true,
      getContents: () => [
        ...entries.map(([, file], i) => `import m${i} from ${JSON.stringify(file)}`),
        `export const menus = {`,
        ...entries.map(([name], i) => `  ${JSON.stringify(name)}: m${i},`),
        `}`
      ].join('\n')
    })

    // menus.mjs 옆에 타입 파일 → '#nuxtbase/menus' 의 메뉴 이름이 자동완성됨
    addTemplate({
      filename: 'nuxtbase/menus.d.mts',
      write: true,
      getContents: () => [
        `import type { NavigationMenuItem } from '@nuxt/ui'`,
        `export type MenuName = ${entries.length ? entries.map(([n]) => JSON.stringify(n)).join(' | ') : 'never'}`,
        `export declare const menus: Record<MenuName, NavigationMenuItem[] | NavigationMenuItem[][]>`
      ].join('\n')
    })

    // nuxt.config 의 menus 키 타입
    addTypeTemplate({
      filename: 'types/nuxtbase-menus.d.ts',
      getContents: () => [
        `declare module 'nuxt/schema' {`,
        `  interface NuxtConfig { menus?: Record<string, string> }`,
        `}`,
        `export {}`
      ].join('\n')
    })

    nuxt.options.alias['#nuxtbase/menus'] = slash(join(nuxt.options.buildDir, 'nuxtbase/menus.mjs'))

    // 메뉴 파일이 추가/삭제되면 다시 빌드 (내용 변경은 Vite HMR 로 바로 반영)
    nuxt.hook('builder:watch', async (event, path) => {
      if ((event === 'add' || event === 'unlink') && path.includes(MENU_DIR)) {
        await nuxt.callHook('restart')
      }
    })
  }
})
