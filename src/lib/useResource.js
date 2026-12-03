import { useEffect, useState } from 'react'

export function useResource(loader) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState(null)
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      try {
        const data = await loader(controller.signal)
        if (!controller.signal.aborted) setResult({ loader, attempt, status: 'ready', data, error: null })
      } catch (error) {
        if (!controller.signal.aborted) setResult({ loader, attempt, status: 'error', data: null, error })
      }
    }
    load()
    return () => controller.abort()
  }, [loader, attempt])

  const current = result?.loader === loader && result.attempt === attempt
  return {
    status: current ? result.status : 'loading',
    data: current ? result.data : null,
    error: current ? result.error : null,
    retry: () => setAttempt(previous => previous + 1),
  }
}
