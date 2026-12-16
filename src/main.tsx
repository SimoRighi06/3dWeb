import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource-variable/inter/index.css'
import './styles/base.css'
import './styles/site.css'
import { MotionProvider } from './core/motion'
import { PelerSite } from './sites/peler/PelerSite'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionProvider>
      <PelerSite />
    </MotionProvider>
  </StrictMode>,
)
