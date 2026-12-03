import { useState } from 'react'
import { Field, StatusBlock } from '../components/UI'
import { confirmMutation, getAdminProjects } from '../lib/projectAdmin'
import { supabase } from '../lib/supabase'
import { useResource } from '../lib/useResource'
import ProjectForm from './ProjectForm'

export default function ManageProjects({busy, setBusy}) {
  const projects = useResource(getAdminProjects)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [editing, setEditing] = useState(null)
  const [message, setMessage] = useState('')
  async function mutate(project, field) {
    if (busy) return
    if (!field && !window.confirm('Delete “' + project.title + '”? This removes the project record.')) return
    setBusy(true)
    setMessage('')
    try {
      const query = supabase.from('projects')
      let change = field ? query.update({[field]: !project[field]}) : query.delete()
      if (field) {
        change = project[field] == null ? change.is(field, null) : change.eq(field, project[field])
      }
      await confirmMutation(change.eq('id', project.id), project.id)
      setMessage(field ? 'Project updated.' : 'Project deleted.')
      projects.retry()
    } catch (error) { setMessage(error.message); projects.retry() }
    finally { setBusy(false) }
  }
  if (editing) return <ProjectForm project={editing} busy={busy} setBusy={setBusy} onCancel={() => setEditing(null)}
    onSaved={() => { setEditing(null); setMessage('Project updated.'); projects.retry() }} />
  const rows = projects.data || []
  const matches = rows.filter(row => (!category || row.category === category) &&
    String(row.title ?? '').toLowerCase().includes(search.trim().toLowerCase()))
  return <section className="admin-manage"><h2>Manage projects</h2>
    <div className="admin-filters">
      <Field label="Search projects"><input value={search} onChange={e => setSearch(e.target.value)} type="search" /></Field>
      <Field label="Filter by category"><select value={category} onChange={e => setCategory(e.target.value)}>
        <option value="">All categories</option>{[...new Set([category,...rows.map(p => p.category)].filter(Boolean))]
          .map(value => <option key={value}>{value}</option>)}</select></Field>
    </div>
    {projects.status !== 'ready' ? <StatusBlock status={projects.status} onRetry={projects.retry} />
      : matches.length === 0 ? <StatusBlock status="empty" message="No matching projects." />
      : <ul>{matches.map(project => <li key={project.id}>
        <div><h3>{project.title}</h3><p>{project.category || 'Uncategorized'} · {project.is_published ? 'Published' : 'Draft'}{project.is_featured && ' · Featured'}</p></div>
        <div className="actions"><button disabled={busy} onClick={() => setEditing(project)}>Edit</button>
          <button disabled={busy} onClick={() => mutate(project,'is_featured')}>{project.is_featured ? 'Unfeature' : 'Feature'}</button>
          <button disabled={busy} onClick={() => mutate(project,'is_published')}>{project.is_published ? 'Unpublish' : 'Publish'}</button>
          <button disabled={busy} onClick={() => mutate(project)}>Delete</button></div>
      </li>)}</ul>}
    <p role="status">{message}</p>
  </section>
}
