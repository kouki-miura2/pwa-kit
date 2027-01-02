import { defineStore } from 'pinia'
import { computed } from 'vue'

import { createStoredSetting } from '../utils/storedSetting.ts'

/** `system` follows the setting of the device. */
export type ThemeSetting = 'system' | 'light' | 'dark'

export const useThemeStore = defineStore('theme', () => {
  // index.html reads the same key, to color the initial loading screen
  const stored = createStoredSetting<ThemeSetting>('theme', ['system', 'light', 'dark'])

  const setting = computed(() => stored.value.value ?? 'system')

  return { setting, setSetting: stored.set }
})
