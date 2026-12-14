import { accessibility } from './accessibility/index.js'
import { cognitiveLoad } from './cognitive-load/index.js'
import { errorTracking } from './error-tracking/index.js'
import { frictionLog } from './friction-log/index.js'
import { highContrast } from './high-contrast/index.js'
import { uiAdaptation } from './ui-adaptation/index.js'

export {
  accessibility,
  cognitiveLoad,
  errorTracking,
  frictionLog,
  highContrast,
  uiAdaptation,
}

export const hciModules = [
  cognitiveLoad,
  errorTracking,
  uiAdaptation,
  frictionLog,
  highContrast,
  accessibility,
]
