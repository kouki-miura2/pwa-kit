/** Whether the device is an iPhone or iPad, where apps cannot be installed from JavaScript. */
export const isIosDevice = ({
  userAgent,
  maxTouchPoints,
}: Pick<Navigator, 'userAgent' | 'maxTouchPoints'>) =>
  /iPhone|iPad|iPod/.test(userAgent) ||
  // iPadOS reports itself as a Mac by default, but Macs have no touch screen
  (userAgent.includes('Macintosh') && maxTouchPoints > 1)
