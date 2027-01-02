import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

import { createStoredSetting } from './storedSetting.ts'

let browserWindow: EventTarget
let items: Map<string, string>

beforeEach(() => {
  browserWindow = new EventTarget()
  items = new Map()
  vi.stubGlobal('window', browserWindow)
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => items.set(key, value),
  })
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const block = () => {
  throw new Error('Blocked')
}

const create = () => createStoredSetting('size', ['small', 'large'])

test('keeps the value on the device', () => {
  const setting = create()
  expect(setting.value.value).toBeUndefined()
  setting.set('large')
  expect(setting.value.value).toBe('large')
  expect(create().value.value).toBe('large')
})

test('ignores unknown values', () => {
  items.set('size', 'huge')
  expect(create().value.value).toBeUndefined()
})

test('follows changes in other tabs', () => {
  const setting = create()
  items.set('size', 'small')
  browserWindow.dispatchEvent(Object.assign(new Event('storage'), { key: 'size' }))
  expect(setting.value.value).toBe('small')
})

test('works until the page is closed if the storage is blocked', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('localStorage', { getItem: block, setItem: block })
  const setting = create()
  setting.set('small')
  expect(setting.value.value).toBe('small')
})
