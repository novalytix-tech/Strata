import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the build portable (static hosting, artifact preview).
export default defineConfig({ plugins: [react()], base: './' })
