import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ASSETS_ROOT = path.resolve(__dirname, 'assets')

const MIME_MAP = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
}

function serveProjectAudioPlugin() {
  return {
    name: 'serve-project-audio-assets',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = (req.url || '').split('?')[0]
        if (
          !rawUrl.startsWith('/assets/backsound/') &&
          !rawUrl.startsWith('/assets/interaktif_sound/') &&
          !rawUrl.startsWith('/assets/moderator_tts/')
        ) {
          return next()
        }
        const relPath = decodeURIComponent(rawUrl.replace(/^\/assets\//, ''))
        const fullPath = path.resolve(ASSETS_ROOT, relPath)
        // Strict path-traversal guard
        if (!fullPath.startsWith(ASSETS_ROOT) || !fs.existsSync(fullPath)) {
          return next()
        }
        const stat = fs.statSync(fullPath)
        if (!stat.isFile()) return next()

        const ext = path.extname(fullPath).toLowerCase()
        const mime = MIME_MAP[ext] || 'application/octet-stream'
        const range = req.headers.range

        if (range) {
          const match = /bytes=(\d+)-(\d*)/.exec(range)
          const start = match ? Number(match[1]) : 0
          const end = match && match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1
          if (start >= stat.size || start > end) {
            res.writeHead(416, {
              'Content-Range': `bytes */${stat.size}`,
              'Cache-Control': 'no-store',
            })
            res.end()
            return
          }
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${stat.size}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': end - start + 1,
            'Content-Type': mime,
            'Cache-Control': 'no-store',
          })
          fs.createReadStream(fullPath, { start, end }).pipe(res)
        } else {
          res.writeHead(200, {
            'Content-Length': stat.size,
            'Content-Type': mime,
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-store',
          })
          fs.createReadStream(fullPath).pipe(res)
        }
      })
    },
    closeBundle() {
      // Use NTFS hardlinks (0 extra disk space on Drive D!) with copy fallback
      const linkOrCopyDir = (srcDir, dstDir) => {
        fs.mkdirSync(dstDir, { recursive: true })
        for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
          const s = path.join(srcDir, entry.name)
          const d = path.join(dstDir, entry.name)
          if (entry.isDirectory()) {
            linkOrCopyDir(s, d)
          } else {
            if (fs.existsSync(d)) fs.unlinkSync(d)
            try {
              fs.linkSync(s, d)
            } catch {
              fs.copyFileSync(s, d)
            }
          }
        }
      }
      for (const sub of ['backsound', 'interaktif_sound', 'moderator_tts']) {
        const src = path.join(ASSETS_ROOT, sub)
        const dst = path.resolve(__dirname, 'dist', 'assets', sub)
        if (fs.existsSync(src)) {
          linkOrCopyDir(src, dst)
        }
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), serveProjectAudioPlugin()],
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'vendor-motion', test: /node_modules[\\/]framer-motion/ },
            { name: 'vendor-lottie', test: /node_modules[\\/]lottie-web/ },
            { name: 'vendor-react', test: /node_modules[\\/](react|react-dom|scheduler)/ },
          ],
        },
      },
    },
  },
})
