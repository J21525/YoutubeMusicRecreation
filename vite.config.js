import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
  server: {
    proxy: {
      '/navidrome': {
        target: 'http://192.168.1.215:4533',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/navidrome/, ''),
      },
    },
  },
})