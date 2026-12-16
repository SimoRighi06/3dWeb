import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource-variable/inter/index.css'
import '../../styles/base.css'
import './ondina.css'
import { MotionProvider } from '../../core/motion'
import { OndinaSite } from './OndinaSite'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <OndinaSite />
    </MotionProvider>
  </StrictMode>,
)
