import { useEffect, useRef, useState } from 'react'
import { Field } from '../components/UI'
import { supabase } from '../lib/supabase'
import { safeHttpUrl } from '../lib/urls'
import { categories, confirmMutation, imageTypes, maxGallery, optionalUrl, uploadImage, validateFiles } from '../lib/projectAdmin'

const defaults = {title:'', category:categories[0], short_description:'', full_description:'', year:'',
  live_url:'', github_url:'', is_featured:false, is_published:true}

function MediaPreview({value, label, onRemove}) {
  const image = useRef(null)
  useEffect(() => {
    if (!(value instanceof File)) return
    const url = URL.createObjectURL(value)
    image.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [value])
  const local = value instanceof File
  const src = local ? undefined : safeHttpUrl(value)
  return <div className="admin-preview">{(local || src) && <img ref={image} alt={label} src={src} />}
    <button type="button" onClick={onRemove}>Remove {label}</button></div>
}

export default function ProjectForm({project, onSaved, onCancel, onUnconfirmed, busy, setBusy}) {
  const [form, setForm] = useState(() => Object.fromEntries(Object.entries(defaults)
    .map(([key, fallback]) => [key, project ? project[key] ?? (key === 'category' ? '' : fallback) : fallback])))
  const [cover, setCover] = useState(project?.cover_image_url ?? '')
  const [gallery, setGallery] = useState(project?.gallery_images ?? [])
  const [message, setMessage] = useState('')
  const uploads = useRef(new Map())
  const options = [...new Set([...categories, form.category])]
  function update(event) {
    const { name, type, checked, value } = event.target
    setForm(fields => ({...fields, [name]:type === 'checkbox' ? checked : value}))
  }
  function choose(event, isCover) {
    const files = [...event.target.files]
    event.target.value = ''
    if (!files.length) return
    try {
      validateFiles(files)
      if (!isCover && gallery.length + files.length > maxGallery) throw new Error('Keep up to 12 gallery images.')
      if (isCover) setCover(files[0])
      else setGallery(items => [...items, ...files])
      setMessage('')
    } catch (error) { setMessage(error.message) }
  }
  async function media(value, folder) {
    if (!(value instanceof File)) return value
    if (!uploads.current.has(value)) uploads.current.set(value, await uploadImage(value, folder))
    return uploads.current.get(value)
  }
  async function save(event) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('Saving project…')
    try {
      if (!form.title.trim()) throw new Error('Enter a project title.')
      const payload = {...form, title:form.title.trim()}
      for (const key of ['live_url','github_url']) {
        if (project && form[key] === (project[key] ?? '')) delete payload[key]
        else payload[key] = optionalUrl(form[key])
      }
      if (project) {
        for (const key of Object.keys(defaults)) {
          if (form[key] === (project[key] ?? (key === 'category' ? '' : defaults[key]))) delete payload[key]
        }
      }
      if (!project || cover !== (project.cover_image_url ?? '')) payload.cover_image_url = await media(cover, 'cover')
      if (!project || gallery !== project.gallery_images && (gallery.length || project.gallery_images)) {
        payload.gallery_images = []
        for (const item of gallery) payload.gallery_images.push(await media(item, 'gallery'))
      }
      const table = supabase.from('projects')
      if (project) {
        if (Object.keys(payload).length) await confirmMutation(table.update(payload).eq('id', project.id), project.id)
      } else {
        // The database owns ID generation. Keep uploaded URLs across retries.
        await confirmMutation(table.insert(payload))
      }
      onSaved()
    } catch (error) {
      if (!project && error.uncertain) {
        setMessage('Check the project list before submitting this form again.')
        onUnconfirmed()
      } else setMessage(error.message || 'Unable to save the project.')
    }
    finally { setBusy(false) }
  }
  return <form onSubmit={save} className="admin-form">
    <fieldset disabled={busy}><legend>{project ? 'Edit project' : 'Add project'}</legend>
      <Field label="Title"><input name="title" value={form.title} onChange={update} required /></Field>
      <Field label="Category"><select name="category" value={form.category} onChange={update}>
        {options.map(category => <option key={category} value={category}>{category || 'Uncategorized'}</option>)}</select></Field>
      {[['short_description','Short description'], ['full_description','Full description']].map(([name,label]) =>
        <Field key={name} label={label}><textarea rows={name === 'full_description' ? 5 : 2} name={name} value={form[name]} onChange={update}/></Field>)}
      {[['year','Year'], ['live_url','Live URL'], ['github_url','GitHub URL']].map(([name,label]) =>
        <Field key={name} label={label}><input name={name} value={form[name]} onChange={update} /></Field>)}
      <Field label="Cover image" hint="JPEG, PNG, WebP, GIF or AVIF. Up to 5 MiB per image.">
        <input type="file" accept={Object.keys(imageTypes).join(',')} onChange={e => choose(e, true)} /></Field>
      {cover && <MediaPreview key={cover instanceof File ? cover.name : cover} value={cover} label="cover" onRemove={() => setCover('')} />}
      <Field label="Gallery images" hint="Choose up to 12 images. Existing images stay in their current order.">
        <input type="file" multiple accept={Object.keys(imageTypes).join(',')} onChange={e => choose(e, false)} /></Field>
      <div className="admin-previews">{gallery.map((value,index) => <MediaPreview key={index} value={value}
        label={'gallery image ' + (index + 1)} onRemove={() => setGallery(items => items.filter((_,i) => i !== index))} />)}</div>
      {[['is_featured','Featured'],['is_published','Published']].map(([name,label]) =>
        <label key={name} className="admin-check"><input type="checkbox" name={name} checked={form[name]} onChange={update} /> {label}</label>)}
      <div className="actions"><button className="button" type="submit">{project ? 'Save changes' : 'Add project'}</button>
        {onCancel && <button type="button" onClick={onCancel}>Cancel edit</button>}</div>
    </fieldset><p role="status">{message}</p>
  </form>
}
