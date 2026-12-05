import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Carpeta /MusicVideos, junto a /src
const videosDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'MusicVideos')
const videoTypes = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }

// Publica /MusicVideos (con sus subcarpetas Artista/Álbum) en la ruta /music-videos, igual que hará nginx en producción:
//  - una carpeta  → lista JSON [{ name, type: 'file' | 'directory', mtime, size }]
//  - un archivo   → el video, con soporte de Range (necesario para saltar dentro del video)
const musicVideos = () => ({
  name: 'music-videos',
  configureServer(server) {
    server.middlewares.use('/music-videos', (req, res, next) => {
      const relative = decodeURIComponent(req.url.split('?')[0]).replace(/^\/+/, '')
      const target = path.resolve(videosDir, relative)

      // Evita salir de la carpeta con "../"
      if (target !== videosDir && !target.startsWith(videosDir + path.sep)) {
        res.statusCode = 403
        return res.end()
      }

      // La carpeta raíz aún no existe: lista vacía, sin error
      if (!fs.existsSync(target)) {
        if (target === videosDir) {
          res.setHeader('Content-Type', 'application/json')
          return res.end('[]')
        }
        return next()
      }

      const stat = fs.statSync(target)

      if (stat.isDirectory()) {
        const list = fs.readdirSync(target, { withFileTypes: true }).map((entry) => {
          const info = fs.statSync(path.join(target, entry.name))
          return {
            name: entry.name,
            type: entry.isDirectory() ? 'directory' : 'file',
            mtime: info.mtime.toUTCString(),
            size: entry.isDirectory() ? undefined : info.size,
          }
        })
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify(list))
      }

      const type = videoTypes[target.split('.').pop().toLowerCase()] ?? 'application/octet-stream'
      const range = req.headers.range
      if (range) {
        const [from, to] = range.replace('bytes=', '').split('-')
        const start = parseInt(from, 10)
        const end = to ? parseInt(to, 10) : stat.size - 1
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${stat.size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': type,
        })
        fs.createReadStream(target, { start, end }).pipe(res)
      } else {
        res.writeHead(200, { 'Content-Length': stat.size, 'Accept-Ranges': 'bytes', 'Content-Type': type })
        fs.createReadStream(target).pipe(res)
      }
    })
  },
})

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    musicVideos(),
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
