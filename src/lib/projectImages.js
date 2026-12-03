import { safeHttpUrl } from './urls'

export function projectImages(project) {
  const gallery = Array.isArray(project.gallery_images) ? project.gallery_images : []
  return [...new Set([project.cover_image_url, ...gallery].map(safeHttpUrl).filter(Boolean))]
}

// Transform support must be explicitly enabled for this Supabase project.
// External images, signed links and existing transformation URLs retain their original request.
export function imageSources(src, widths, sizes, transforms = import.meta.env.VITE_STORAGE_IMAGE_TRANSFORMS === 'true',
  storageOrigin = import.meta.env.VITE_SUPABASE_URL) {
  if (!transforms || !src || !storageOrigin || !widths) return {}
  const url = new URL(src)
  const prefix = '/storage/v1/object/public/portfolio-images/'
  if (url.origin !== new URL(storageOrigin).origin || !url.pathname.startsWith(prefix) || url.search ||
      !/\.(?:jpe?g|png|webp|avif)$/i.test(url.pathname)) return {}
  url.pathname = url.pathname.replace('/object/public/', '/render/image/public/')
  const srcSet = widths.map(width => {
    url.searchParams.set('width', width)
    url.searchParams.set('resize', 'contain')
    return url.href + ' ' + width + 'w'
  }).join(', ')
  return { srcSet, sizes }
}

const warmed = new Map()
export function warmGallery(project) {
  const connection = navigator.connection
  if (connection?.saveData || ['slow-2g','2g'].includes(connection?.effectiveType)) return
  const cover = safeHttpUrl(project.cover_image_url)
  const url = projectImages(project).find(source => source !== cover)
  if (!url || warmed.has(url)) return
  if (warmed.size >= 32) warmed.delete(warmed.keys().next().value)
  const image = new Image()
  warmed.set(url, image)
  image.fetchPriority = 'low'
  image.onerror = () => { if (warmed.get(url) === image) warmed.delete(url) }
  image.src = url
}
