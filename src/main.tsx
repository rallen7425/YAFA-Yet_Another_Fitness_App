import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/instrument-sans'
import './styles/index.css'
import App from './App.tsx'
import { initData } from './db/init'
import { keepAppUpdated } from './pwa'

const root = document.getElementById('root')
if (!root) throw new Error('Missing #root element')

keepAppUpdated()
void initData().catch((err: unknown) => console.error('YAFA data setup failed', err))

createRoot(root).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
