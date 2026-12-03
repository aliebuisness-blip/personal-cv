import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '../../src/index.css'
import { Badge, ButtonLink, Dialog, Field, ProjectCard, SectionHeading, StatusBlock } from '../../src/components/UI'

export default function FoundationPreview() {
  const [open, setOpen] = useState(false)
  const [retries, setRetries] = useState(0)
  const project = { id: 'fixture', title: 'Project fixture', category: 'Software', short_description: 'Card description.', gallery_images: [] }
  return <main>
    <SectionHeading title="Foundation fixture" eyebrow="Components">Component behaviors</SectionHeading>
    <Badge>Software</Badge>
    <ButtonLink to="/contact">Contact</ButtonLink>
    <Field label="Project title"><input id="fixture-title" /></Field>
    <ProjectCard project={project} onClick={() => setOpen(true)} />
    <button type="button" onClick={() => setOpen(true)}>Open details</button>
    {open && <Dialog title="Fixture details" onClose={() => setOpen(false)}>
      <button type="button" onClick={() => setOpen(false)}>Done</button>
    </Dialog>}
    <StatusBlock status="loading" message="Loading fixture" />
    <StatusBlock status="error" message="Cannot load fixture" onRetry={() => setRetries(n => n + 1)} />
    <StatusBlock status="empty" message="No fixture results" />
    <output aria-label="Retries">{retries}</output>
  </main>
}

createRoot(document.getElementById('root')).render(<BrowserRouter><FoundationPreview /></BrowserRouter>)
