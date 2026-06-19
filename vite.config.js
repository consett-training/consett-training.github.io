import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // For consett-training.github.io (user/org site), the base is /
  // If you use a project repo (e.g. github.com/consett-training/tracker), change to '/tracker/'
  base: '/',
})
