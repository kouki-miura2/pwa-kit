import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

import { captureInstallPrompt } from '../utils/installPrompt.ts'
import { useInstallStore } from './install.ts'

let browserWindow: EventTarget

const stubBrowser = ({ standalone = false } = {}) => {
  browserWindow = Object.assign(new EventTarget(), {
    matchMedia: () => ({ matches: standalone }),
  })
  vi.stubGlobal('window', browserWindow)
  vi.stubGlobal('navigator', { userAgent: 'Android', maxTouchPoints: 5 })
}

const createPromptEvent = (outcome: 'accepted' | 'dismissed') =>
  Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn(async () => {}),
    userChoice: Promise.resolve({ outcome }),
  })

beforeEach(() => {
  setActivePinia(createPinia())
  stubBrowser()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

test('install opens the dialog once and marks the app as installed when accepted', async () => {
  const install = useInstallStore()
  expect(install.canPrompt).toBe(false)

  const event = createPromptEvent('accepted')
  browserWindow.dispatchEvent(event)
  expect(event.defaultPrevented).toBe(true)
  expect(install.canPrompt).toBe(true)

  await install.install()
  await install.install()
  expect(event.prompt).toHaveBeenCalledOnce()
  expect(install.canPrompt).toBe(false)
  expect(install.isInstalled).toBe(true)
})

test('install leaves the app uninstalled when the dialog is dismissed', async () => {
  const install = useInstallStore()
  browserWindow.dispatchEvent(createPromptEvent('dismissed'))

  await install.install()
  expect(install.canPrompt).toBe(false)
  expect(install.isInstalled).toBe(false)
})

test('canPrompt is true when the event fired before the store was created', () => {
  captureInstallPrompt()
  const event = createPromptEvent('accepted')
  browserWindow.dispatchEvent(event)

  expect(event.defaultPrevented).toBe(true)
  expect(useInstallStore().canPrompt).toBe(true)
})

test('isInstalled is true when running as an installed app', () => {
  stubBrowser({ standalone: true })
  expect(useInstallStore().isInstalled).toBe(true)
})

test('isInstalled becomes true when installed from the browser menu', () => {
  const install = useInstallStore()
  browserWindow.dispatchEvent(createPromptEvent('accepted'))

  browserWindow.dispatchEvent(new Event('appinstalled'))
  expect(install.isInstalled).toBe(true)
  expect(install.canPrompt).toBe(false)
})
