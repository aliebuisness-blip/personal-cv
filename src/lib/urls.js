export function safeHttpUrl(value) {
  if (typeof value !== 'string') return ''
  const input = value.trim()
  if (!input || /[\s\\\p{Cc}]/u.test(input)) return ''
  const absolute = /^https?:\/\//i.test(input)
  // Older records may contain a hostname and path without a scheme.
  if (!absolute && !/^(?:[a-z\d-]+\.)+[a-z]{2,}(?::\d+)?(?:[/?#]|$)/i.test(input)) return ''
  try {
    const url = new URL(absolute ? input : `https://${input}`)
    return url.username || url.password ? '' : url.href
  } catch {
    return ''
  }
}
