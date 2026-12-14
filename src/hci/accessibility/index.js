let liveRegion = null

/** Creates one polite live region so later screens can announce status changes. */
export function ensureLiveRegion() {
  if (liveRegion) return liveRegion

  liveRegion = document.createElement('div')
  liveRegion.id = 'aria-live-status'
  liveRegion.setAttribute('role', 'status')
  liveRegion.setAttribute('aria-live', 'polite')
  liveRegion.setAttribute('aria-atomic', 'true')
  liveRegion.className = 'visually-hidden'
  document.body.appendChild(liveRegion)
  return liveRegion
}

export function announce(message) {
  const region = ensureLiveRegion()
  region.textContent = ''
  region.textContent = message
}

export const accessibility = {
  id: 'accessibility',
  label: 'ARIA accessibility',
  status: 'active',
}
