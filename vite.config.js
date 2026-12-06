import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cloudflare } from '@cloudflare/vite-plugin'
import { spawn } from 'child_process'
import net from 'net'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const CITY_DEV_PORT = 3000

function isPortOpen(port, host = '127.0.0.1') {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host })
    socket.once('connect', () => {
      socket.destroy()
      resolve(true)
    })
    socket.once('error', () => {
      socket.destroy()
      resolve(false)
    })
  })
}

async function waitForPort(port, timeoutMs = 10000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    if (await isPortOpen(port)) return true
    await new Promise((r) => setTimeout(r, 100))
  }
  return false
}

function showcaseCityPlugin() {
  let cityProcess = null

  const cleanup = () => {
    if (cityProcess && !cityProcess.killed) {
      cityProcess.kill()
      cityProcess = null
    }
  }

  return {
    name: 'showcase-city-integration',
    async configureServer(server) {
      const alreadyRunning = await isPortOpen(CITY_DEV_PORT)
      if (!alreadyRunning) {
        const cityDir = path.resolve(__dirname, 'showcase-city')
        const viteBin = path.resolve(cityDir, 'node_modules/vite/bin/vite.js')
        cityProcess = spawn(
          process.execPath,
          [viteBin, '--port', String(CITY_DEV_PORT), '--strictPort', '--host', '127.0.0.1'],
          {
            cwd: cityDir,
            stdio: ['ignore', 'pipe', 'pipe'],
          }
        )
        cityProcess.stderr?.on('data', (chunk) => {
          const msg = chunk.toString().trim()
          if (msg) console.error(`[showcase-city] ${msg}`)
        })
        cityProcess.on('exit', () => {
          cityProcess = null
        })
        server.httpServer?.once('close', cleanup)
        process.once('exit', cleanup)
      }

      server.middlewares.use(async (req, res, next) => {
        const urlPath = req.url?.split('?')[0]
        if (urlPath === '/city') {
          res.writeHead(302, { Location: '/city/' })
          res.end()
          return
        }
        if (urlPath?.startsWith('/city/')) {
          await waitForPort(CITY_DEV_PORT, 10000)
        }
        next()
      })
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = req.url?.split('?')[0]
        if (urlPath === '/city') {
          res.writeHead(302, { Location: '/city/' })
          res.end()
          return
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cloudflare(), showcaseCityPlugin()],
  server: {
    watch: {
      ignored: [
        '**/dist/**',
        '**/.dist/**',
        '**/showcase-city/dist/**',
        '**/showcase-city/.dist/**',
        '**/showcase-city/node_modules/**',
        '**/.wrangler/**',
      ],
    },
    proxy: {
      '/city': {
        target: `http://127.0.0.1:${CITY_DEV_PORT}`,
        ws: true,
        changeOrigin: true,
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-framer';
          }
          if (id.includes('node_modules/@sanity')) {
            return 'vendor-sanity';
          }
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
        }
      }
    }
  }
})
