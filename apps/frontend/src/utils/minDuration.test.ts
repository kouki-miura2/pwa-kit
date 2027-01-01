import { afterEach, beforeEach, expect, test, vi } from 'vite-plus/test'

import { parseSeconds, withMinDuration } from './minDuration.ts'

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

const resolveAfter = (ms: number) =>
  new Promise<string>((resolve) => {
    setTimeout(() => resolve('done'), ms)
  })

test.each([
  ['2', 2],
  ['0.5', 0.5],
  ['0', 0],
  [undefined, 1],
  ['', 1],
  [' ', 1],
  ['abc', 1],
  ['-1', 1],
  ['Infinity', 1],
])('parseSeconds(%j) returns %d', (value, expected) => {
  expect(parseSeconds(value, 1)).toBe(expected)
})

test.each([
  ['the minimum duration when the task is faster', 100, 1000],
  ['the task when it is slower', 3000, 3000],
])('withMinDuration waits for %s', async (_, taskMs, expectedMs) => {
  const onResolve = vi.fn()
  void withMinDuration(resolveAfter(taskMs), 1000).then(onResolve)

  await vi.advanceTimersByTimeAsync(expectedMs - 1)
  expect(onResolve).not.toHaveBeenCalled()

  await vi.advanceTimersByTimeAsync(1)
  expect(onResolve).toHaveBeenCalledWith('done')
})

test('withMinDuration rejects without waiting when the task fails', async () => {
  await expect(withMinDuration(Promise.reject(new Error('failed')), 1000)).rejects.toThrow('failed')
})
