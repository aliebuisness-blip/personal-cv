import { cloneElement, useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, X } from 'lucide-react'
import { safeHttpUrl } from '../lib/urls.js'
import { warmGallery } from '../lib/projectImages'
import ProjectImage from './ProjectImage'
import './ui.css'

export function ButtonLink({ to, href, className = '', children, ...props }) {
  const classes = `button ${className}`.trim()
  return to
    ? <Link className={classes} to={to} {...props}>{children}</Link>
    : <a className={classes} href={href} {...props}>{children}</a>
}

export function SectionHeading({ eyebrow, title, children, action }) {
  return (
    <header className="ui-section-heading">
      <div>
        {eyebrow && <p className="ui-caption">{eyebrow}</p>}
        <h2>{title}</h2>
        {children}
      </div>
      {action}
    </header>
  )
}

export function Badge({ children }) {
  return <span className="ui-badge">{children}</span>
}

export function ProjectCard({ project, onClick, to, active, priority }) {
  const source = safeHttpUrl(project.cover_image_url)
  const intent = useRef(null)
  const stopIntent = () => clearTimeout(intent.current)
  function startIntent() {
    stopIntent()
    intent.current = setTimeout(() => warmGallery(project), 180)
  }
  useEffect(() => () => clearTimeout(intent.current), [project])
  const events = { onFocus:startIntent, onBlur:stopIntent, onPointerLeave:stopIntent,
    onPointerEnter:event => { if (event.pointerType === 'mouse') startIntent() } }
  const title = project.title || 'Untitled project'
  const content = <>
    {source && <ProjectImage key={source} src={source} variant="cover" active={active} priority={priority}
      sizes={to ? '(max-width: 760px) 90vw, (max-width: 1386px) 30vw, 400px' : '(max-width: 680px) 78vw, 544px'} />}
    <span className="ui-project-meta">
      {project.category && <span>{project.category}</span>}
      {project.year && <span>{project.year}</span>}
    </span>
    <span className="ui-project-title">{title} <ArrowUpRight aria-hidden="true" size={22} /></span>
    {project.short_description && <span className="ui-project-copy">{project.short_description}</span>}
  </>
  return to
    ? <Link {...events} className="ui-project" to={to} aria-label={`View ${title}`}>{content}</Link>
    : <button {...events} className="ui-project" type="button" onClick={() => onClick(project)} aria-label={`View ${title}`}>{content}</button>
}

export function Field({ label, children, hint }) {
  const generatedId = useId()
  const id = children.props.id || generatedId
  const hintId = hint ? `${id}-hint` : undefined
  const description = [children.props['aria-describedby'], hintId].filter(Boolean).join(' ') || undefined
  return <div className="ui-field">
    <label htmlFor={id}>{label}</label>
    {cloneElement(children, { id, 'aria-describedby': description })}
    {hint && <small id={hintId}>{hint}</small>}
  </div>
}

export function Dialog({ title, onClose, children, className = '' }) {
  const ref = useRef(null)
  const titleId = useId()
  useEffect(() => {
    const opener = document.activeElement
    const modal = ref.current
    modal.showModal()
    return () => {
      modal.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [])
  function onBackdrop(event) {
    if (event.target !== ref.current) return
    const { top, bottom, left, right } = ref.current.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose()
  }
  function containTab(event) {
    if (event.key !== 'Tab') return
    const controls = [...ref.current.querySelectorAll(
      'a[href], button, input, select, textarea, summary, [tabindex]',
    )].filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && node.getClientRects().length)
    const first = controls[0]
    const last = controls.at(-1)
    const boundary = event.shiftKey ? first : last
    if (document.activeElement === boundary) {
      event.preventDefault()
      const destination = event.shiftKey ? last : first
      destination.focus()
    }
  }
  return <dialog ref={ref} aria-labelledby={titleId} className={`ui-dialog ${className}`}
    onClick={onBackdrop} onKeyDown={containTab} onCancel={event => { event.preventDefault(); onClose() }}>
    <header className="ui-dialog-heading">
      <h2 id={titleId}>{title}</h2>
      <button className="ui-dialog-close" type="button" onClick={onClose} aria-label="Close dialog"><X aria-hidden="true" /></button>
    </header>
    {children}
  </dialog>
}

export function StatusBlock({ status, message, onRetry }) {
  const defaults = { loading: 'Loading…', empty: 'No items available.', error: 'Unable to load this section.' }
  if (!(status in defaults)) return null
  return <div className={`ui-status ui-status-${status}`} role="status">
    {status === 'loading' && <span className="ui-skeleton" aria-hidden="true" />}
    <span>{message || defaults[status]}</span>
    {status === 'error' && onRetry && <button type="button" className="button" onClick={onRetry}>Try again</button>}
  </div>
}
