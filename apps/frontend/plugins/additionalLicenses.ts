import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

import type { Plugin } from 'vite-plus'

import type { License } from '../src/types/license.ts'

const root = join(import.meta.dirname, '..')

const readNotoSansJp = (): License => ({
  name: 'Noto Sans JP',
  identifier: 'OFL-1.1',
  note: 'The font of the text in the app. https://fonts.google.com/noto/specimen/Noto+Sans+JP',
  text: readFileSync(join(root, 'public/fonts/noto-sans-jp/OFL.txt'), 'utf8').trim(),
})

/** Workbox is part of the service worker, which is built separately from the app. */
const readWorkbox = (): License => {
  // workbox-build is a dependency of vite-plugin-pwa, so it has to be found from there
  const pluginPath = createRequire(import.meta.url).resolve('vite-plugin-pwa')
  const packagePath = createRequire(pluginPath).resolve('workbox-build/package.json')
  const { version, license } = JSON.parse(readFileSync(packagePath, 'utf8'))
  return {
    name: 'workbox',
    version,
    identifier: license,
    note: 'Makes the app work offline. https://github.com/GoogleChrome/workbox',
    text: readFileSync(join(dirname(packagePath), 'LICENSE'), 'utf8').trim(),
  }
}

/**
 * Adds the licenses that Vite cannot find to the file from its `build.license` option, which
 * covers only the packages bundled into the app. Add anything else you copy into the app here.
 */
export const additionalLicenses = (fileName: string): Plugin => ({
  name: 'additional-licenses',
  apply: 'build',
  enforce: 'post',
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const file = bundle[fileName]
      if (file?.type !== 'asset') {
        this.error(`${fileName} was not found. Check build.license in vite.config.ts.`)
      }
      const bundled: Array<License> = JSON.parse(file.source.toString())
      const licenses = [...bundled, readNotoSansJp(), readWorkbox()].toSorted((a, b) =>
        a.name.localeCompare(b.name, 'en'),
      )
      file.source = JSON.stringify(licenses)
    },
  },
})
