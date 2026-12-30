import { expect, test } from 'vite-plus/test'

import rootPackage from '../../../../package.json'
import { getVersion } from './version.ts'

test('getVersion returns the root package.json version', () => {
  expect(getVersion()).toBe(rootPackage.version)
})
