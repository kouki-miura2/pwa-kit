import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'
import type { App } from 'vue'

import { useErrorStore } from '../stores/error.ts'
import { handleUncaughtErrors } from './errorHandling.ts'

let browserWindow: EventTarget
let config: App['config']
let failNavigation: (error: unknown) => void

const dispatch = (type: string, properties: object) =>
  browserWindow.dispatchEvent(Object.assign(new Event(type), properties))

beforeEach(() => {
  setActivePinia(createPinia())
  vi.spyOn(console, 'error').mockImplementation(() => {})
  browserWindow = new EventTarget()
  vi.stubGlobal('window', browserWindow)
  config = {} as App['config']
  handleUncaughtErrors(
    { config },
    {
      onError: (handler) => {
        failNavigation = handler as typeof failNavigation
        return () => {}
      },
    },
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

test.each([
  ['components', () => config.errorHandler?.(new Error('secret'), null, '')],
  ['navigations', () => failNavigation(new Error('secret'))],
  ['promises', () => dispatch('unhandledrejection', { reason: new Error('secret') })],
  ['scripts', () => dispatch('error', { error: new Error('secret') })],
])('shows a message without details for errors in %s', (_, fail) => {
  fail()
  const errors = useErrorStore()
  expect(errors.message).toBeDefined()
  expect(errors.message).not.toContain('secret')
  expect(errors.needsReload).toBe(false)
  errors.dismiss()
  expect(errors.message).toBeUndefined()
})

test('ignores canceled requests and browser notices', () => {
  dispatch('unhandledrejection', { reason: new DOMException('', 'AbortError') })
  dispatch('error', { error: undefined })
  expect(useErrorStore().message).toBeUndefined()
})

test('keeps asking to reload when the files of a screen are missing', () => {
  const error = new Error('Failed to fetch')
  dispatch('vite:preloadError', { payload: error })
  const errors = useErrorStore()
  const { message } = errors
  failNavigation(error)
  expect(errors.needsReload).toBe(true)
  expect(errors.message).toBe(message)
})
