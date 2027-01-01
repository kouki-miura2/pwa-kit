import { createPinia, setActivePinia } from 'pinia'
import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

import { useUpdateStore } from './update.ts'

const HOUR_MS = 60 * 60 * 1000

const createWorker = (state: ServiceWorkerState) =>
  Object.assign(new EventTarget(), { state, postMessage: vi.fn() })
type FakeWorker = ReturnType<typeof createWorker>

const createRegistration = () =>
  Object.assign(new EventTarget(), {
    active: createWorker('activated') as FakeWorker | null,
    installing: null as FakeWorker | null,
    waiting: null as FakeWorker | null,
    update: vi.fn(async () => {}),
  })

let registration: ReturnType<typeof createRegistration>
let container: EventTarget
let page: EventTarget & { visibilityState: string }
const reload = vi.fn()

beforeEach(() => {
  vi.useFakeTimers()
  setActivePinia(createPinia())
  reload.mockClear()
  registration = createRegistration()
  container = Object.assign(new EventTarget(), { register: async () => registration })
  page = Object.assign(new EventTarget(), { visibilityState: 'visible' })
  vi.stubGlobal('navigator', { serviceWorker: container })
  vi.stubGlobal('document', page)
  vi.stubGlobal('location', { reload })
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const beginInstall = () => {
  const worker = createWorker('installing')
  registration.installing = worker
  registration.dispatchEvent(new Event('updatefound'))
  return worker
}

const changeState = async (worker: FakeWorker, state: ServiceWorkerState) => {
  worker.state = state
  registration.installing = null
  registration.waiting = state === 'installed' ? worker : null
  worker.dispatchEvent(new Event('statechange'))
  await vi.advanceTimersByTimeAsync(0)
}

test('shows the message once a new version is downloaded, and dismiss hides only the message', async () => {
  const update = useUpdateStore()
  await update.start()

  const worker = beginInstall()
  expect(update.isPromptVisible).toBe(false)
  await changeState(worker, 'installed')
  expect(update.isPromptVisible).toBe(true)

  update.dismiss()
  expect(update.isPromptVisible).toBe(false)
  expect(update.isUpdateAvailable).toBe(true)
  expect(worker.postMessage).not.toHaveBeenCalled()
})

test('shows the message for a version downloaded before the app was opened', async () => {
  registration.waiting = createWorker('installed')
  const update = useUpdateStore()
  await update.start()

  expect(update.isPromptVisible).toBe(true)
})

test('does not treat the first installation as an update', async () => {
  registration.active = null
  const update = useUpdateStore()
  await update.start()

  await changeState(beginInstall(), 'installed')
  expect(update.isUpdateAvailable).toBe(false)
})

test('update reloads the app after the new version is activated', async () => {
  const waiting = createWorker('installed')
  registration.waiting = waiting
  const update = useUpdateStore()
  await update.start()

  update.update()
  expect(waiting.postMessage).toHaveBeenCalledWith({ type: 'SKIP_WAITING' })
  await changeState(waiting, 'activating')
  expect(reload).not.toHaveBeenCalled()
  await changeState(waiting, 'activated')
  expect(reload).toHaveBeenCalledOnce()
})

test('asks for a reload when another tab switched to the new version', async () => {
  const update = useUpdateStore()
  await update.start()

  container.dispatchEvent(new Event('controllerchange'))
  expect(update.isPromptVisible).toBe(true)
  expect(reload).not.toHaveBeenCalled()

  update.update()
  expect(reload).toHaveBeenCalledOnce()
})

test('checks every hour and on return to the foreground, even after a failed check', async () => {
  await useUpdateStore().start()
  registration.update.mockRejectedValueOnce(new Error('offline'))

  await vi.advanceTimersByTimeAsync(2 * HOUR_MS)
  expect(registration.update).toHaveBeenCalledTimes(2)

  page.visibilityState = 'hidden'
  page.dispatchEvent(new Event('visibilitychange'))
  expect(registration.update).toHaveBeenCalledTimes(2)

  page.visibilityState = 'visible'
  page.dispatchEvent(new Event('visibilitychange'))
  expect(registration.update).toHaveBeenCalledTimes(3)
})

test('check returns false when there is no new version', async () => {
  const update = useUpdateStore()
  await update.start()

  await expect(update.check()).resolves.toBe(false)
})

test('check waits for the download and returns true', async () => {
  const update = useUpdateStore()
  await update.start()
  const worker = createWorker('installing')
  registration.installing = worker

  const result = update.check()
  await vi.advanceTimersByTimeAsync(0)
  await changeState(worker, 'installed')
  await expect(result).resolves.toBe(true)
})

test('check rejects when offline or when the download fails', async () => {
  const update = useUpdateStore()
  await update.start()
  registration.update.mockRejectedValueOnce(new Error('offline'))
  await expect(update.check()).rejects.toThrow('offline')

  const worker = createWorker('installing')
  registration.installing = worker
  const failure = expect(update.check()).rejects.toThrow('Failed to install')
  await vi.advanceTimersByTimeAsync(0)
  await changeState(worker, 'redundant')
  await failure
})
