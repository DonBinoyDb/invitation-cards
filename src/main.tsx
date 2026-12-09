import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import './index.css'
import App from './App.tsx'

function DismissPreloader() {
  useEffect(() => {
    const preloader = document.getElementById('site-preloader')
    if (preloader) preloader.dataset.ready = ''
  }, [])

  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HelmetProvider>
      <App />
      <DismissPreloader />
    </HelmetProvider>
  </StrictMode>,
)
