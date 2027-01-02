/**
 * Applies light or dark mode outside Vuetify: the page background and the browser's own UI.
 * The script in index.html does the same before the app has loaded.
 */
export const applyColorScheme = (isDark: boolean) => {
  document.documentElement.dataset.colorScheme = isDark ? 'dark' : 'light'
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
  const color = isDark ? meta?.dataset.dark : meta?.dataset.light
  if (meta && color) {
    meta.content = color
  }
}
