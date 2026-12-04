import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import { defineConfig } from 'vite'

// Carpeta /MusicVideos, junto a /src
const videosDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'MusicVideos')
const videoTypes = { mp4: 'video/mp4', m4v: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime' }

// Publica /MusicVideos en la ruta /music-videos (igual que hará nginx en producción)
const musicVideos = () => ({
  name: 'music-videos',
  configureServer(server) {
    server.middlewares.use('/music-videos', (req, res, next) => {
      const name = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, '')

      // /music-videos/ → lista de archivos en JSON
      if (name === '') {
        const list = fs.existsSync(videosDir)
          ? fs.readdirSync(videosDir, { withFileTypes: true })
              .filter((entry) => entry.isFile())
              .map((entry) => ({ name: entry.name, type: 'file' }))
          : []
        res.setHeader('Content-Type', 'application/json')
        return res.end(JSON.stringify(list))
      }

      // /music-videos/archivo.mp4 → el video, con soporte de Range (necesario para saltar en el video)
      const file = path.join(videosDir, path.basename(name)) // basename evita salir de la carpeta
      if (!fs.existsSync(file)) return next()

      const { size } = fs.statSync(file)
      const type = videoTypes[file.split('.').pop().toLowerCase()] ?? 'application/octet-stream'
      const range = req.headers.range

      if (range) {
        const [from, to] = range.replace('bytes=', '').split('-')
        const start = parseInt(from, 10)
        const end = to ? parseInt(to, 10) : size - 1
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${size}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': end - start + 1,
          'Content-Type': type,
        })
        fs.createReadStream(file, { start, end }).pipe(res)
      } else {
        res.writeHead(200, { 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Content-Type': type })
        fs.createReadStream(file).pipe(res)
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