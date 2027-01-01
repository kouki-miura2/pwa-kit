// Keep static imports here minimal: everything they pull in, CSS included, delays the
// initial loading screen in index.html. Import app dependencies in bootstrap.ts instead.
import { captureInstallPrompt } from './utils/installPrompt.ts'
import { parseSeconds, withMinDuration } from './utils/minDuration.ts'

const DEFAULT_MIN_SECONDS = 1

const loadApp = async () => {
  const { createReadyApp } = await import('./bootstrap.ts')
  return createReadyApp()
}

const showError = () => {
  document.querySelector('#initial-loading')?.setAttribute('hidden', '')
  document.querySelector('#initial-loading-error')?.removeAttribute('hidden')
  document
    .querySelector('#initial-loading-reload')
    ?.addEventListener('click', () => location.reload())
}

captureInstallPrompt()

try {
  const minSeconds = parseSeconds(
    import.meta.env.VITE_INITIAL_LOADING_MIN_SECONDS,
    DEFAULT_MIN_SECONDS,
  )
  const app = await withMinDuration(loadApp(), minSeconds * 1000)
  app.mount('#app')
} catch (error) {
  console.error(error)
  showError()
}
