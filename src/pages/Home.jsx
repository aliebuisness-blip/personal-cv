import { createElement } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Download, Aperture, Code2, Layers3, Terminal } from 'lucide-react'
import { ButtonLink, ProjectCard, SectionHeading, StatusBlock } from '../components/UI'
import { getFeaturedProjects, getHomeServices, getProfile, safeHttpUrl } from '../lib/portfolio'
import { useResource } from '../lib/useResource'
import portrait from './MyPic.jpeg'
import './home.css'

const disciplines = [[Aperture, 'Visual design'], [Code2, 'Full-stack development'], [Layers3, 'Software'], [Terminal, 'Vibe coding']]

function Collection({ resource, empty, name, children }) {
  if (resource.status !== 'ready') return <StatusBlock status={resource.status} onRetry={resource.retry}
    message={resource.status === 'loading' ? `Loading ${name}…` : `Couldn’t load ${name}.`} />
  return resource.data.length ? children(resource.data) : <StatusBlock status="empty" message={empty}/>
}

export default function Home() {
  const profile = useResource(getProfile)
  const projects = useResource(getFeaturedProjects)
  const services = useResource(getHomeServices)
  const person = profile.data
  const name = person?.full_name?.trim() || 'Ali Abdullah'
  const [first, ...rest] = name.split(/\s+/)
  const cv = safeHttpUrl(person?.cv_url)
  return <div className="home-v2">
    <div className="wrapper">
      <section className="home-opening" aria-label="Introduction">
        <div className="home-intro">
          <p className="kicker">Digital architect</p>
          <h1 className="home-name">{first}{rest.length > 0 && <> <em>{rest.join(' ')}</em></>}<span aria-hidden="true">.</span></h1>
          <h2 className="home-line">{person?.hero_title || 'Your ideas deserve better execution.'}</h2>
          <p className="home-description">{person?.hero_description || 'I design interfaces and build websites and software, from the first sketch to the working product.'}</p>
          <div className="actions">
            <ButtonLink to="/work">Explore my work <ArrowRight size={17}/></ButtonLink>
            <Link className="text-link" to="/contact">Let’s talk <ArrowUpRight size={16}/></Link>
            {cv && <a className="text-link" href={cv} target="_blank" rel="noreferrer">View CV <Download size={15}/></a>}
          </div>
          {profile.status !== 'ready' && <StatusBlock status={profile.status} onRetry={profile.retry}
            message={profile.status === 'loading' ? 'Loading profile…' : 'Profile details are unavailable.'}/>}
        </div>
        <figure className="portrait-plate">
          <div className="plate-grid" aria-hidden="true"/>
          <div className="portrait-mount"><img width="399" height="469" fetchPriority="high"
            src={safeHttpUrl(person?.profile_image_url) || portrait} alt={name}
            onError={event => { if (event.currentTarget.getAttribute('src') !== portrait) event.currentTarget.src = portrait }}/></div>
          <figcaption><span>{name}</span><span>Portrait</span></figcaption>
        </figure>
      </section>
    </div>
    <div className="discipline-strip"><div className="wrapper disciplines">
      {disciplines.map(([Icon, label]) => <div key={label}>{createElement(Icon, { size: 19, strokeWidth: 1.4, 'aria-hidden': true })}{label}</div>)}
    </div></div>
    <div className="wrapper">
      <section className="home-section">
        <SectionHeading eyebrow="Portfolio" title="Selected work" action={<Link to="/work" className="text-link">All projects <ArrowUpRight size={16}/></Link>}/>
        <Collection resource={projects} name="featured projects" empty="Featured projects will appear here when published.">
          {rows => <div className="home-projects">{rows.map(row => <ProjectCard key={row.id} project={row} to={'/work?project=' + encodeURIComponent(row.id)}/>)}</div>}
        </Collection>
      </section>
      <section className="page-section home-capabilities"><div><p className="kicker">Services</p><h2 className="editorial-title">Capabilities</h2><Link to="/services" className="text-link">View services <ArrowUpRight size={16}/></Link></div>
        <Collection resource={services} name="services" empty="No active services are listed.">
          {rows => <dl>{rows.map(row => <div key={row.id}><dt>{row.title}</dt><dd>{row.description}</dd></div>)}</dl>}
        </Collection>
      </section>
      <section className="page-section home-note"><p className="kicker">About me</p>
        <h2 className="editorial-title">Design meets engineering.</h2>
        <p className="lede">{person?.about_text || 'My work moves between UI/UX, branding, websites, systems and frontend implementation.'}</p>
        <div className="actions"><Link to="/about" className="text-link">Read my story <ArrowRight size={16}/></Link>
          <Link to="/contact" className="text-link">Contact me <ArrowUpRight size={16}/></Link></div>
        {person && <div className="home-channels">{[person.email, person.whatsapp, person.linkedin, person.github].filter(Boolean).map((value, i) => <span key={i}>{value}</span>)}</div>}
      </section>
    </div>
  </div>
}
