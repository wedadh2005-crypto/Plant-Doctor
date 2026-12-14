const samples = []

/** Storage for future cognitive-load signals. Detection rules are not implemented yet. */
export const cognitiveLoad = {
  id: 'cognitive-load',
  label: 'Cognitive load detection',
  status: 'scaffold',
  record(sample) {
    const entry = { ...sample, at: Date.now() }
    samples.push(entry)
    return entry
  },
  getSamples() {
    return samples.slice()
  },
  clear() {
    samples.length = 0
  },
}
