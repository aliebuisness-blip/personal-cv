import { supabase } from './supabase'
import { safeHttpUrl } from './urls'

export const categories = ['UI/UX', 'Branding', 'Website', 'Dashboard', 'App Design', 'Full Stack Dev', 'Software']
export const imageTypes = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' }
export const maxGallery = 12
export const maxFileBytes = 5 * 1024 * 1024

export function validateFiles(files) {
  for (const file of files) {
    if (!Object.hasOwn(imageTypes, file.type) || !file.size || file.size > maxFileBytes)
      throw new Error('Choose JPEG, PNG, WebP, GIF or AVIF images up to 5 MiB each.')
  }
}

export function optionalUrl(value) {
  if (!value.trim()) return ''
  const url = safeHttpUrl(value)
  if (!url) throw new Error('Enter a valid HTTP or HTTPS project link.')
  return url
}

export async function uploadImage(file, folder) {
  const bucket = supabase.storage.from('portfolio-images')
  const path = 'projects/' + folder + '/' + crypto.randomUUID() + '.' + imageTypes[file.type]
  const { error } = await bucket.upload(path, file)
  if (error) throw error
  return bucket.getPublicUrl(path).data.publicUrl
}

export async function getAdminProjects(signal) {
  const { data, error } = await supabase.from('projects').select('*').order('created_at', {ascending:false}).abortSignal(signal)
  if (error) throw error
  return data
}

export async function confirmMutation(query, id) {
  const {data, error, status} = await query.select('id').single()
  if (error || data?.id == null || (id != null && data.id !== id)) {
    const failure = new Error(error?.message || 'Project change could not be confirmed. Refresh the project list before retrying.')
    failure.uncertain = !status || status >= 500 || !error || status === 406
    throw failure
  }
}
