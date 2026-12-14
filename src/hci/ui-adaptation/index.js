const state = {
  contrast: 'default',
  density: 'default',
  guidance: 'default',
}

/** Holds adaptation state. Rules that change the UI from load or errors come later. */
export const uiAdaptation = {
  id: 'ui-adaptation',
  label: 'Contextual UI adaptation',
  status: 'scaffold',
  getState() {
    return { ...state }
  },
  apply(partial) {
    Object.assign(state, partial)
    return this.getState()
  },
  reset() {
    state.contrast = 'default'
    state.density = 'default'
    state.guidance = 'default'
    return this.getState()
  },
}
