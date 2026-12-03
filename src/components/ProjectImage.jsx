import { useEffect, useRef, useState } from 'react'
import { ImageOff } from 'lucide-react'
import { imageSources } from '../lib/projectImages'

const widths = {cover:[320, 544, 800, 1088], thumb:[80, 160]}

export default function ProjectImage({src, alt = '', variant, sizes, active, priority = 'auto'}) {
  const frame = useRef(null)
  const [near, setNear] = useState(false)
  const [status, setStatus] = useState('loading')
  const [originalOnly, setOriginalOnly] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (active !== undefined || near) return
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        setNear(true)
        observer.disconnect()
      }
    }, {rootMargin:variant === 'thumb' ? '0px' : '160px 0px'})
    observer.observe(frame.current)
    return () => observer.disconnect()
  }, [active, near, variant])
  useEffect(() => {
    if (variant !== 'cover' || status !== 'error') return
    const card = frame.current.closest('.ui-project')
    function retry() {
      setAttempt(n => n + 1)
      setStatus('loading')
    }
    card.addEventListener('focus', retry)
    card.addEventListener('pointerenter', retry)
    window.addEventListener('online', retry)
    return () => {
      card.removeEventListener('focus', retry)
      card.removeEventListener('pointerenter', retry)
      window.removeEventListener('online', retry)
    }
  }, [status, variant])
  const load = active ?? near
  const sources = load && !originalOnly ? imageSources(src, widths[variant], sizes) : {}
  return <span ref={frame} className={'project-media project-media--' + variant} data-status={status}>
    {status !== 'error' && <img key={attempt} alt={alt} width={variant === 'thumb' ? 80 : 600}
      height={variant === 'thumb' ? 60 : 400} decoding="async" loading={load ? 'eager' : 'lazy'}
      fetchPriority={priority} {...sources} src={load ? src : undefined}
      onLoad={() => setStatus('ready')} onError={() => {
        if (sources.srcSet) setOriginalOnly(true)
        else setStatus('error')
      }} />}
    {status === 'error' && <span className="media-error">
      <ImageOff aria-hidden="true" size={20} />
      {variant !== 'thumb' && <span>{variant === 'cover' ? 'Cover unavailable · Open project to retry' : 'Image unavailable'}</span>}
      {variant === 'gallery' && <button type="button" className="button secondary" onClick={() => {
        setAttempt(n => n + 1)
        setStatus('loading')
      }}>Retry image</button>}
    </span>}
  </span>
}
