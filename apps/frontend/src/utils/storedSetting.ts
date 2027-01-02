import { readonly, ref } from 'vue'

/** Reads a setting, or returns undefined if it is missing, invalid, or the storage is blocked. */
const read = <Value extends string>(key: string, values: ReadonlyArray<Value>) => {
  try {
    const stored = localStorage.getItem(key)
    return values.find((value) => value === stored)
  } catch {
    return undefined
  }
}

/**
 * A setting kept on the device and shared between tabs. Undefined until it is set.
 * For larger data, use the IndexedDB wrapper instead.
 */
export const createStoredSetting = <Value extends string>(
  key: string,
  values: ReadonlyArray<Value>,
) => {
  const value = ref<Value | undefined>(read(key, values))

  window.addEventListener('storage', (event) => {
    // The key is null when the whole storage is cleared
    if (event.key === key || event.key === null) {
      value.value = read(key, values)
    }
  })

  const set = (newValue: Value) => {
    value.value = newValue
    try {
      localStorage.setItem(key, newValue)
    } catch (error) {
      // The setting still applies until the page is closed
      console.error(error)
    }
  }

  return { value: readonly(value), set }
}
