import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { Badge, Dialog, ProjectCard, StatusBlock } from '../components/UI'
import { getPublishedProjects, safeHttpUrl } from '../lib/portfolio'
import { useResource } from '../lib/useResource'
import ProjectImage from '../components/ProjectImage'
import { projectImages } from '../lib/projectImages'
import './work.css'

function Rail({ category, projects, onOpen, primary }) {
  const rail = useRef(null)
  const [edges, setEdges] = useState({ start: true, end: true })
  const [requested, setRequested] = useState(() => new Set())
  useEffect(() => {
    const cards = [...rail.current.children]
    const indices = new Map(cards.map((card, index) => [card, index]))
    // A viewport-root observer honors both the page and the strip's clipping.
    const observer = new IntersectionObserver(entries => {
      const ids = new Set()
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const index = indices.get(entry.target)
        for (const row of projects.slice(Math.max(0, index - 1), index + 3)) ids.add(row.id)
      }
      if (ids.size) setRequested(previous => [...ids].some(id => !previous.has(id)) ? new Set([...previous, ...ids]) : previous)
    })
    cards.forEach(card => observer.observe(card))
    return () => observer.disconnect()
  }, [projects])
  useEffect(() => {
    const node = rail.current
    function measure() {
      setEdges({ start: node.scrollLeft < 2, end: node.scrollLeft + node.clientWidth >= node.scrollWidth - 2 })
    }
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    node.addEventListener('scroll', measure, { passive: true })
    measure()
    return () => {
      observer.disconnect()
      node.removeEventListener('scroll', measure)
    }
  }, [projects.length])
  function move(direction) {
    const node = rail.current
    node.scrollBy({ left: direction * (node.children[0].getBoundingClientRect().width + 20) })
  }
  return <section className="work-rail">
    <header><h2>{category}</h2>
      {!(edges.start && edges.end) && <div className="rail-controls">
        <button aria-label={'Previous ' + category + ' projects'} disabled={edges.start} onClick={() => move(-1)}><ArrowLeft/></button>
        <button aria-label={'Next ' + category + ' projects'} disabled={edges.end} onClick={() => move(1)}><ArrowRight/></button>
      </div>}
    </header>
    <div className="work-strip" ref={rail} onKeyDown={event => {
      const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0
      if (!direction) return
      const cards = [...rail.current.children]
      const next = cards[cards.indexOf(event.target.closest('button')) + direction]
      if (next) { event.preventDefault(); next.focus() }
    }}>
      {projects.map((project, index) => <ProjectCard key={project.id} project={project} onClick={onOpen}
        active={requested.has(project.id)} priority={primary && index === 0 ? 'high' : 'auto'}/>)}
    </div>
  </section>
}

function ProjectDetails({ project, onClose }) {
  const [index, setIndex] = useState(0)
  const touch = useRef(null)
  const images = projectImages(project)
  const count = images.length
  const current = Math.min(index, Math.max(0, count - 1))
  function change(step) {
    if (count > 1) setIndex((current + count + step) % count)
  }
  useEffect(() => {
    if (count <= 1) return
    function onKey(event) {
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return
      event.preventDefault()
      const step = event.key === 'ArrowRight' ? 1 : -1
      setIndex(previous => (Math.min(previous, count - 1) + count + step) % count)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [count])
  const metadata = [['Version', project.version], ['Platform', project.platform], ['Status', project.status],
    ['System requirements', project.system_requirements], ['Release notes', project.release_notes]]
    .filter(([, value]) => typeof value === 'string' && value.trim())
  const links = [['Visit project', project.live_url], ['GitHub', project.github_url],
    ...(project.category === 'Software' ? [['Demo', project.demo_url], ['Download', project.download_url]] : [])]
  return <Dialog title={project.title || 'Untitled project'} onClose={onClose} className="work-dialog">
    {!!count && <div className="work-viewer" onTouchStart={e => {
      const t = e.touches[0]
      touch.current = [t.clientX, t.clientY]
    }} onTouchCancel={() => { touch.current = null }} onTouchEnd={e => {
      if (!touch.current) return
      const t = e.changedTouches[0]
      const dx = t.clientX - touch.current[0]
      const dy = t.clientY - touch.current[1]
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1)
      touch.current = null
    }}>
      <ProjectImage key={images[current]} src={images[current]} variant="gallery" active
        alt={project.title + ', image ' + (current + 1)} />
      {count > 1 && <div className="gallery-bar">
        <button aria-label="Previous image" onClick={() => change(-1)}><ArrowLeft/></button>
        <output aria-label="Gallery position">{current + 1} / {count}</output>
        <button aria-label="Next image" onClick={() => change(1)}><ArrowRight/></button>
      </div>}
    </div>}
    {count > 1 && <div className="work-thumbs" aria-label="Gallery thumbnails">{images.map((url, n) =>
      <button key={url} aria-label={'Show image ' + (n + 1)} aria-pressed={current === n} onClick={() => setIndex(n)}>
        <ProjectImage src={url} variant="thumb" sizes="64px" />
      </button>)}</div>}
    <div className="work-details"><div className="actions"><Badge>{project.category || 'Other'}</Badge>{project.year && <span>{project.year}</span>}</div>
      {project.short_description && <p className="lede">{project.short_description}</p>}
      {project.full_description && <p>{project.full_description}</p>}
      {project.category === 'Software' && metadata.length > 0 && <dl>{metadata.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
      <div className="actions">{links.map(([label, url]) => safeHttpUrl(url) && <a key={label} className="text-link"
        href={safeHttpUrl(url)} target="_blank" rel="noreferrer">{label}<ArrowUpRight size={16}/></a>)}</div>
    </div>
  </Dialog>
}

export default function WorkPage() {
  const resource = useResource(getPublishedProjects)
  const [category, setCategory] = useState('')
  const [params, setParams] = useSearchParams()
  const { state } = useLocation()
  const navigate = useNavigate()
  const projects = resource.data ?? []
  const selected = projects.find(row => String(row.id) === params.get('project'))
  const groups = new Map()
  for (const row of projects) {
    const key = row.category || 'Other'
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(row)
  }
  function open(project) {
    const next = new URLSearchParams(params)
    next.set('project', project.id)
    setParams(next, { state: { fromRail: true }, preventScrollReset: true })
  }
  function close() {
    if (state?.fromRail) return navigate(-1)
    const next = new URLSearchParams(params)
    next.delete('project')
    setParams(next, { replace: true, preventScrollReset: true })
  }
  return <div className="wrapper work-page">
    <header className="page-intro"><p className="kicker">Portfolio</p><h1 className="display-title">Work archive<span>.</span></h1>
      {groups.size > 0 && <label className="work-filter">Filter by category
        <select value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All categories</option>{[...groups.keys()].map(key => <option key={key}>{key}</option>)}
        </select></label>}
    </header>
    {resource.status !== 'ready' && <StatusBlock status={resource.status} onRetry={resource.retry}
      message={resource.status === 'error' ? 'Couldn’t load projects.' : 'Loading projects…'}/>}
    {resource.status === 'ready' && !projects.length && <StatusBlock status="empty" message="There are no published projects yet."/>}
    {[...groups].filter(([key]) => !category || key === category).map(([key, rows], index) =>
      <Rail key={key} category={key} projects={rows} primary={index === 0 && !selected} onOpen={open}/>)}
    {selected && <ProjectDetails key={selected.id} project={selected} onClose={close}/>}
  </div>
}
