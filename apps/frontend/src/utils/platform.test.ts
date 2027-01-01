import { expect, test } from 'vite-plus/test'

import { isIosDevice } from './platform.ts'

test.each([
  ['iPhone', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', 5, true],
  ['iPad', 'Mozilla/5.0 (iPad; CPU OS 18_7 like Mac OS X)', 5, true],
  ['iPad reporting itself as a Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 5, true],
  ['Mac', 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 0, false],
  ['Android', 'Mozilla/5.0 (Linux; Android 10; K)', 5, false],
  ['Windows with a touch screen', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10, false],
])('isIosDevice detects %s', (_, userAgent, maxTouchPoints, expected) => {
  expect(isIosDevice({ userAgent, maxTouchPoints })).toBe(expected)
})
