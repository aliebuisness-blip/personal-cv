import { supabase } from './supabase.js'
export { safeHttpUrl } from './urls.js'

async function rows(request, signal) {
  const { data, error } = await request.abortSignal(signal)
  if (error) throw error
  return data ?? []
}

function published() {
  return supabase.from('projects').select('*').eq('is_published', true)
    .order('created_at', { ascending: false })
}

function activeServices() {
  return supabase.from('services').select('*').eq('is_active', true)
    .order('sort_order', { ascending: true })
}

export const getFeaturedProjects = signal => rows(published().eq('is_featured', true).limit(3), signal)
export const getPublishedProjects = signal => rows(published(), signal)
export const getServices = signal => rows(activeServices(), signal)
export const getHomeServices = signal => rows(activeServices().limit(6), signal)

export async function getProfile(signal) {
  const profiles = await rows(supabase.from('profile_settings').select('*').limit(1), signal)
  return profiles[0] ?? null
}
