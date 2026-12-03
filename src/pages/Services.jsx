import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ButtonLink, SectionHeading, StatusBlock } from '../components/UI'
import { getServices } from '../lib/portfolio'
import { useResource } from '../lib/useResource'
import './services.css'

const disciplines = [
  ['UI / UX', 'Better flow. Better structure.', 'Screens that feel cleaner, clearer, and easier to trust.'],
  ['Websites', 'Stronger first impression.', 'Something you can actually show with confidence.'],
  ['Frontend', 'Good design, properly translated.', 'Clean implementation without breaking the whole visual feel.'],
]

const outcomes = [
  ['Clean Hierarchy', 'Better spacing, section rhythm, and structure that feels intentional.'],
  ['Modern Execution', 'Design that translates into polished interfaces and working screens.'],
  ['Client Presentation', 'Work shaped to look stronger in real business and portfolio settings.'],
  ['Usable Systems', 'Layouts and flows that are practical and visually clear.'],
]

const process = [
  ['Define the direction', 'Clarify the purpose, audience, and visual direction before jumping into random design.'],
  ['Build the structure', 'Organize the layout, hierarchy, and section flow so it feels cleaner and more premium.'],
  ['Refine and execute', 'Polish the final output so it is presentable and usable.'],
]

const bestFit = [
  'Portfolio websites with stronger visual presence',
  'Business websites that need cleaner structure',
  'Landing pages for software and service presentation',
  'Dashboard interfaces with better clarity',
  'Brand identity support for digital consistency',
  'Frontend execution of polished UI concepts',
  'Software development proposals for focused tools and workflows',
]

function ServiceList() {
  const services = useResource(getServices)

  if (services.status !== 'ready') {
    return <StatusBlock status={services.status} onRetry={services.retry}
      message={services.status === 'loading' ? 'Loading services…' : 'Couldn’t load services.'} />
  }

  if (!services.data.length) return <StatusBlock status="empty" message="No active services are listed." />

  return <div className="service-list">
    {services.data.map(service => (
      <details key={service.id} className="service-disclosure">
        <summary>
          <span>{service.title || 'Service details'}</span>
          <Plus size={22} aria-hidden="true" />
        </summary>
        <div className="service-preview">
          {service.description && <p>{service.description}</p>}
          <Link to="/contact" className="text-link">Ask about this service <ArrowUpRight aria-hidden="true" size={16} /></Link>
        </div>
      </details>
    ))}
  </div>
}

export default function Services() {
  return <div className="wrapper services-page">
    <header className="services-intro">
      <div className="services-intro-copy">
        <p className="kicker">Services</p>
        <h1 className="display-title">Strong digital work, <em>properly presented.</em></h1>
        <p className="lede">I help shape websites, interfaces, brands, and digital systems so they feel structured and ready to show with confidence.</p>
        <div className="actions">
          <ButtonLink to="/contact">Let’s work <ArrowRight size={18} aria-hidden="true" /></ButtonLink>
          <Link className="text-link" to="/work">View projects <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
      <dl className="services-discipline-list">
        {disciplines.map(([discipline, title, description]) => <div key={discipline}>
          <dt>{discipline}</dt>
          <dd><strong>{title}</strong><p>{description}</p></dd>
        </div>)}
      </dl>
    </header>

    <section className="page-section services-catalog">
      <SectionHeading title="What I can help with" />
      <ServiceList />
    </section>

    <section className="page-section">
      <SectionHeading title="Why clients hire for this work" />
      <dl className="services-outcomes">
        {outcomes.map(([title, description]) => <div key={title}>
          <dt>{title}</dt>
          <dd>{description}</dd>
        </div>)}
      </dl>
    </section>

    <section className="page-section">
      <SectionHeading title="How the process usually works" />
      <ol className="services-process">
        {process.map(([title, description]) => <li key={title}>
          <h3>{title}</h3><p>{description}</p>
        </li>)}
      </ol>
    </section>

    <section className="page-section services-fit">
      <SectionHeading title="Projects that suit this best" />
      <ul>{bestFit.map(item => <li key={item}>{item}</li>)}</ul>
    </section>
  </div>
}
