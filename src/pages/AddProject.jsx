import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Field } from '../components/UI'
import { supabase } from '../lib/supabase'
import ProjectForm from './ProjectForm'
import ManageProjects from './ManageProjects'
import './admin.css'

function Workspace({busy, setBusy}) {
  const [tab, setTab] = useState('add')
  const [notice, setNotice] = useState('')
  const navigate = useNavigate()
  return <>
    <div className="actions admin-tabs">{[['add','Add'],['manage','Manage']].map(([value,label]) =>
      <button type="button" key={value} disabled={busy} aria-pressed={tab === value} onClick={() => { setTab(value); setNotice('') }}>{label}</button>)}</div>
    {notice && <p role="status">{notice}</p>}
    <div hidden={tab !== 'add'}><ProjectForm busy={busy} setBusy={setBusy} onSaved={() => navigate('/work')}
      onUnconfirmed={() => { setNotice('The save response was interrupted. Check for your project before adding it again.'); setTab('manage') }} /></div>
    {tab === 'manage' && <ManageProjects busy={busy} setBusy={setBusy}/>}
  </>
}

export default function AddProject() {
  const [session, setSession] = useState(undefined)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    const { data: {subscription} } = supabase.auth.onAuthStateChange((_event, current) => setSession(current))
    return () => subscription.unsubscribe()
  }, [])
  async function authenticate(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      const {error} = session ? await supabase.auth.signOut() : await supabase.auth.signInWithPassword({
        email:fields.get('email').trim(), password:fields.get('password'),
      })
      if (error) throw error
    } catch (error) { setMessage(error.message || 'Unable to complete sign-in or sign-out.') }
    finally { setBusy(false) }
  }
  const owner = import.meta.env.VITE_ADMIN_EMAIL?.trim().toLowerCase()
  const allowed = owner && session?.user?.email?.trim().toLowerCase() === owner
  return <div className="wrapper admin-page">
    <header className="page-intro"><p className="kicker">Restricted access</p>
      <h1 className="editorial-title">{allowed ? 'Project workspace' : 'Admin Login'}</h1>
    </header>
    {session === undefined ? <p role="status">Checking access…</p> :
      session ? <><form onSubmit={authenticate}><button disabled={busy} type="submit">Sign out</button></form>
        {allowed ? <Workspace key={session.user.id} busy={busy} setBusy={setBusy}/> : <p>This account does not have admin access.</p>}</>
      : <form className="admin-login" onSubmit={authenticate}>
        <Field label="Email"><input name="email" type="email" autoComplete="username" required /></Field>
        <Field label="Password"><input name="password" type="password" autoComplete="current-password" required /></Field>
        <button className="button" disabled={busy} type="submit">{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>}
    <p role="status">{message}</p>
  </div>
}
