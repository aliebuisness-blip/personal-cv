import { createServer } from 'vite'

export const routes = ['/', '/work', '/services', '/about', '/contact', '/admin/add-project']
const fixturePort = Number(process.env.PORTFOLIO_FIXTURE_PORT || 4176)
if (!Number.isInteger(fixturePort) || fixturePort < 1024 || fixturePort > 65535) throw new Error('Invalid fixture port')
export const fixtureOrigin = 'http://127.0.0.1:' + fixturePort

const project = {
  id: '00000000-0000-4000-8000-000000000001',
  title: 'Fixture project',
  category: 'Software',
  short_description: 'Local browser test project.',
  full_description: 'Synthetic project for interaction testing.',
  year: '2025',
  cover_image_url: fixtureOrigin + '/src/assets/hero.png',
  gallery_images: [fixtureOrigin + '/src/assets/hero.png', fixtureOrigin + '/src/pages/MyPic.jpeg'],
  live_url: fixtureOrigin + '/work',
  github_url: null,
  is_featured: true,
  is_published: true,
  created_at: '2025-03-10T00:00:00Z',
}

export const fixtureTables = {
  projects: [project, { ...project, id: 'legacy', category: 'Web Development', title: 'Legacy project', is_featured: false },
    { ...project, id: 'draft', title: 'Unpublished fixture', is_published: false }],
  services: [
    { id: 'service2', title: 'Interface design', description: 'Fixture interface design description.', is_active: true, sort_order: 2 },
    { id: 'service1', title: 'Web development', description: 'Fixture web development description.', is_active: true, sort_order: 1 },
    { id: 'inactive', title: 'Inactive fixture', description: 'Hidden service.', is_active: false, sort_order: 0 },
  ],
  profile_settings: [{
    full_name: 'Ali Abdullah', email: 'fixture@example.test',
    profile_image_url: fixtureOrigin + '/src/pages/MyPic.jpeg',
    cv_url: fixtureOrigin + '/fixture-cv', linkedin: 'https://www.linkedin.com/in/local-fixture/',
    instagram: 'https://www.instagram.com/local_fixture/', x_url: 'https://x.com/local_fixture',
    github: 'https://github.com/local-fixture', whatsapp: '+12025550123',
  }],
}

function readTable(table, params) {
  let rows = [...fixtureTables[table]]
  for (const [field, filter] of params) {
    if (filter.startsWith('eq.')) rows = rows.filter(row => String(row[field]) === filter.slice(3))
  }
  const order = params.get('order')
  if (order) {
    const [field, direction] = order.split('.')
    rows.sort((a, b) => (a[field] > b[field] ? 1 : a[field] < b[field] ? -1 : 0) * (direction === 'desc' ? -1 : 1))
  }
  if (params.has('limit')) rows = rows.slice(0, Number(params.get('limit')))
  return rows
}

export async function startFixture() {
  Object.assign(process.env, {
    VITE_SUPABASE_URL: fixtureOrigin, VITE_SUPABASE_ANON_KEY: 'fixture-public-key',
    VITE_ADMIN_EMAIL: 'fixture-admin@example.test',
  })
  const server = await createServer({
    envDir: false,
    server: { host: '127.0.0.1', port: fixturePort, strictPort: true, hmr: false },
    logLevel: 'error',
    plugins: [{
      name: 'isolated-fixture',
      configureServer(vite) {
        vite.middlewares.use((request, response, next) => {
          const url = new URL(request.url, fixtureOrigin)
          if (url.pathname === '/fixture-cv') {
            response.end('Local CV fixture')
            return
          }
          if (!url.pathname.startsWith('/rest/v1/')) return next()
          const table = url.pathname.slice('/rest/v1/'.length)
          response.setHeader('content-type', 'application/json')
          if (request.method !== 'GET' || !Object.hasOwn(fixtureTables, table)) {
            response.statusCode = 403
            response.end(JSON.stringify({ message: 'Read-only fixture' }))
            return
          }
          response.end(JSON.stringify(readTable(table, url.searchParams)))
        })
      },
    }],
  })
  await server.listen()
  return server
}
