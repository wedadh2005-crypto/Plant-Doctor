const CONTRAST_QUERY = '(prefers-contrast: more)'

/** Turns on high contrast when the operating system requests more contrast. */
export function watchHighContrast() {
  const media = window.matchMedia(CONTRAST_QUERY)

  const apply = () => {
    if (media.matches) {
      document.documentElement.dataset.contrast = 'high'
    } else {
      delete document.documentElement.dataset.contrast
    }
  }

  apply()
  media.addEventListener('change', apply)

  return () => media.removeEventListener('change', apply)
}

export const highContrast = {
  id: 'high-contrast',
  label: 'Automatic high-contrast mode',
  status: 'active',
}
