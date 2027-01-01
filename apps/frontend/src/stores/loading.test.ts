import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, expect, test } from 'vite-plus/test'

import { useLoadingStore } from './loading.ts'

beforeEach(() => {
  setActivePinia(createPinia())
})

test('withLoading is loading until the task finishes and returns its result', async () => {
  const loading = useLoadingStore()
  expect(loading.isLoading).toBe(false)

  const result = loading.withLoading(async () => 'done')
  expect(loading.isLoading).toBe(true)

  await expect(result).resolves.toBe('done')
  expect(loading.isLoading).toBe(false)
})

test('withLoading stops loading and rethrows when the task fails', async () => {
  const loading = useLoadingStore()

  await expect(
    loading.withLoading(async () => {
      throw new Error('failed')
    }),
  ).rejects.toThrow('failed')
  expect(loading.isLoading).toBe(false)
})

test('isLoading stays true until all overlapping tasks finish', async () => {
  const loading = useLoadingStore()
  let finishSecond!: () => void
  const firstRun = loading.withLoading(async () => {})
  const secondRun = loading.withLoading(
    () =>
      new Promise<void>((resolve) => {
        finishSecond = resolve
      }),
  )

  await firstRun
  expect(loading.isLoading).toBe(true)

  finishSecond()
  await secondRun
  expect(loading.isLoading).toBe(false)
})
