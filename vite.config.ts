import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { authReferencePlugin } from './src/dev/auth-lab/referencePlugin.js'

export default defineConfig({
  plugins: [react(), authReferencePlugin(), {
    name: 'production-content-security-policy',
    apply: 'build',
    transformIndexHtml() {
      return [{ tag: 'meta', attrs: {
        'http-equiv': 'Content-Security-Policy',
        content: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; media-src 'self' blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'",
      }, injectTo: 'head-prepend' }]
    },
  }],
})
