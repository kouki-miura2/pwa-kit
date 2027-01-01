/** Parses a non-negative number of seconds, or returns the fallback if the value is not one. */
export const parseSeconds = (value: string | undefined, fallback: number) => {
  if (!value?.trim()) {
    return fallback
  }
  const seconds = Number(value)
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : fallback
}

/** Resolves with the task's result, but no sooner than `ms`. Rejects as soon as the task fails. */
export const withMinDuration = async <T>(task: Promise<T>, ms: number) => {
  const [result] = await Promise.all([
    task,
    new Promise((resolve) => {
      setTimeout(resolve, ms)
    }),
  ])
  return result
}
