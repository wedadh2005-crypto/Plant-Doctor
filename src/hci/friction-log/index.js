const events = []

/** In-memory friction log. Screen events will be recorded here during later implementation. */
export const frictionLog = {
  id: 'friction-log',
  label: 'Real-time friction logging',
  status: 'scaffold',
  record(event) {
    const entry = { ...event, at: Date.now() }
    events.push(entry)
    return entry
  },
  getEvents() {
    return events.slice()
  },
  clear() {
    events.length = 0
  },
}
