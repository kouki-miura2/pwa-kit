/** Chromium's install prompt event, which is missing from the DOM types. */
export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let capturedEvent: BeforeInstallPromptEvent | undefined

/**
 * Keeps the browser's install prompt event for the install store. The browser may fire it before
 * the store exists, so call this at startup.
 */
export const captureInstallPrompt = () => {
  window.addEventListener('beforeinstallprompt', (event) => {
    // Hide the browser's own install banner
    event.preventDefault()
    capturedEvent = event as BeforeInstallPromptEvent
  })
}

/** Returns the captured event, if any, and forgets it because it can be used only once. */
export const takeCapturedInstallPrompt = () => {
  const event = capturedEvent
  capturedEvent = undefined
  return event
}
