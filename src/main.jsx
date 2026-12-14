import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ensureLiveRegion } from './hci/accessibility/index.js'
import { watchHighContrast } from './hci/high-contrast/index.js'

ensureLiveRegion()
watchHighContrast()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
