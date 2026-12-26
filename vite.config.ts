import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages can serve the repository root or the built Pages artifact.
// Public files sit under /public in the repo and at / in the Vite build.
export default defineConfig({
  plugins: [react(), {
    name: 'public-links',
    apply: 'build',
    transformIndexHtml: {
      order: 'pre',
      handler: html => html.replaceAll('./public/', '/')
        .replace('prashanthrapelli.online/public/preview.jpg', 'prashanthrapelli.online/preview.jpg'),
    },
  }],
  base: '/',
})
