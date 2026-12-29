import { expect, test } from 'vite-plus/test'

import { fn } from './index.ts'
test('fn returns the greeting', () => {
  expect(fn()).toBe('Hello, Vite+!')
})
