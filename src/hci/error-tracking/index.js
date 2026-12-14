const errors = []

/** Counts repeated errors by code. What counts as an error is defined later, per screen. */
export const errorTracking = {
  id: 'error-tracking',
  label: 'Repeated error tracking',
  status: 'scaffold',
  record(error) {
    const entry = { ...error, at: Date.now() }
    errors.push(entry)
    const repeatCount = errors.filter((item) => item.code === entry.code).length
    return { entry, repeatCount }
  },
  getErrors() {
    return errors.slice()
  },
  clear() {
    errors.length = 0
  },
}
