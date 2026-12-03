export const origin = 'https://www.aliabdullahcv.me'
export const routeMeta = {
  '/': ['Ali Abdullah | Design and development', 'Explore Ali Abdullah’s selected design, full-stack development and software work.'],
  '/work': ['Work | Ali Abdullah', 'Browse Ali Abdullah’s published projects, project galleries and software.'],
  '/services': ['Services | Ali Abdullah', 'Explore design and development services, project fit and how to get in touch.'],
  '/about': ['About | Ali Abdullah', 'Read about Ali Abdullah’s approach to design, branding and frontend development.'],
  '/contact': ['Contact | Ali Abdullah', 'Find Ali Abdullah’s contact details and discuss a website, interface or software project.'],
  '/admin/add-project': ['Project administration | Ali Abdullah', 'Restricted project management workspace.'],
}
export const robotsFor = path => path.startsWith('/admin') ? 'noindex, nofollow' : 'index, follow'

export function updateRouteMeta(path) {
  const cleanPath = path.replace(/\/+$/, '') || '/'
  const meta = routeMeta[cleanPath]
  if (!meta) return
  const [title, description] = meta
  document.title = title
  document.querySelector('link[rel="canonical"]').href = origin + cleanPath
  for (const [selector,content] of [
    ['[name="description"]',description], ['[name="robots"]',robotsFor(cleanPath)],
    ['[property="og:title"]',title], ['[property="og:description"]',description], ['[property="og:url"]',origin + cleanPath],
  ]) document.querySelector('meta' + selector).content = content
}
