import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { origin, robotsFor, routeMeta } from './src/lib/routeMeta.js'

function renderHead(html, path) {
  const [title, description] = routeMeta[path]
  return html.replaceAll('__PAGE_TITLE__', title).replaceAll('__PAGE_DESCRIPTION__', description)
    .replaceAll('__PAGE_CANONICAL__', origin + path).replaceAll('__PAGE_ROBOTS__', robotsFor(path))
}

const staticHeads = {
  name: 'portfolio-route-heads',
  enforce: 'post',
  configurePreviewServer(server) {
    server.middlewares.use((request, _response, next) => {
      const url = new URL(request.url, 'http://localhost')
      const path = url.pathname.replace(/\/+$/, '') || '/'
      if (path !== '/' && Object.hasOwn(routeMeta, path)) request.url = path + '/index.html' + url.search
      next()
    })
  },
  transformIndexHtml(html, context) {
    if (!context.server) return html
    return renderHead(html, Object.hasOwn(routeMeta, context.path) ? context.path : '/')
  },
  generateBundle: {
    order: 'post',
    handler(_, bundle) {
      const index = bundle['index.html']
      const template = index.source
      for (const path of Object.keys(routeMeta)) {
        if (path !== '/') this.emitFile({type:'asset',fileName:path.slice(1)+'/index.html',source:renderHead(template,path)})
      }
      index.source = renderHead(template,'/')
    },
  },
}

export default defineConfig({ plugins: [react(), staticHeads] })
