import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import './styles/base.css'
import { showDisplayDiagnostics } from './app/displayDiagnostics'

const root = document.getElementById('root')
if (!root) throw new Error('RAYA root element is missing')

// Removable development entry: no lab import or scenario adapter in production.
if ((import.meta.env.DEV || import.meta.env.VITE_MOBILE_LAB === 'true') && (import.meta.env.VITE_MOBILE_LAB === 'true' || location.pathname.replace(/\/$/, '').endsWith('/__auth-lab') || new URLSearchParams(location.search).has('auth-case'))) {
  void import('./dev/auth-lab/bootstrap').then(module => module.renderAuthDevelopment(root))
} else {
  createRoot(root).render(<StrictMode><App /></StrictMode>)
}

showDisplayDiagnostics()
