import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { followPointer, revealRoute } from './lib/motion'
import { updateRouteMeta } from './lib/routeMeta'
import './App.css'

const pages = [['/', 'Home'], ['/work', 'Work'], ['/services', 'Services'], ['/about', 'About'], ['/contact', 'Contact']]
const adminPath = '/admin/add-project'
const Home = lazy(() => import('./pages/Home'))
const WorkPage = lazy(() => import('./pages/WorkPage'))
const Services = lazy(() => import('./pages/Services'))
const About = lazy(() => import('./pages/About'))
const Contact = lazy(() => import('./pages/Contact'))
const AddProject = lazy(() => import('./pages/AddProject'))

function Brand() {
  return <Link to="/" className="wordmark" aria-label="Ali Abdullah, home">
    <span className="brand-glyph" aria-hidden="true"><i/><i/></span>Ali Abdullah<span className="brand-period" aria-hidden="true">.</span>
  </Link>
}

function Header() {
  const [open, setOpen] = useState(false)
  const toggle = useRef(null)
  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false)
      toggle.current?.focus()
    }
  }
  return <header className="masthead" onKeyDown={closeOnEscape}>
    <div className="wrapper masthead-inner">
      <Brand />
      <button ref={toggle} type="button" className="menu-toggle" aria-expanded={open} aria-controls="primary-nav"
        onClick={() => setOpen(!open)}>{open ? <X size={19}/> : <Menu size={19}/>} Menu</button>
      <nav aria-label="Main navigation" id="primary-nav" className={open ? 'primary-nav is-open' : 'primary-nav'}>
        {pages.map(([path, label]) => <NavLink key={path} to={path} end onClick={() => setOpen(false)}>{label}</NavLink>)}
        <NavLink to={adminPath} className="mobile-admin" onClick={() => setOpen(false)}>Admin</NavLink>
      </nav>
      <Link to="/contact" className="masthead-contact" onPointerMove={followPointer}>Get in touch <ArrowUpRight size={15}/></Link>
    </div>
  </header>
}

function Layout() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)
  const main = useRef(null)
  useEffect(() => {
    updateRouteMeta(pathname)
    if (previous.current !== pathname) {
      previous.current = pathname
      main.current?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
      return revealRoute(main.current)
    }
  }, [pathname])
  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <Header key={pathname}/>
    <main ref={main} id="main-content" tabIndex="-1">
      <Suspense fallback={<div className="wrapper ui-status" role="status">Loading page…</div>}><Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/work" element={<WorkPage/>}/>
        <Route path="/services" element={<Services/>}/>
        <Route path="/about" element={<About/>}/>
        <Route path="/contact" element={<Contact/>}/>
        <Route path={adminPath} element={<AddProject/>}/>
      </Routes></Suspense>
    </main>
    <footer className="site-footer"><div className="wrapper footer-inner">
      <Brand/><div><Link to="/work">Work</Link><Link to="/contact">Contact</Link><Link to={adminPath}>Admin</Link></div>
    </div></footer>
  </>
}

export default function App() {
  return <BrowserRouter><Layout/></BrowserRouter>
}
