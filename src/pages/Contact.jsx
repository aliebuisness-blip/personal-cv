import { createElement, useRef, useState } from 'react'
import { FaInstagram, FaLinkedinIn, FaWhatsapp } from 'react-icons/fa'
import { FaXTwitter } from 'react-icons/fa6'
import { ArrowUpRight } from 'lucide-react'
import { followPointer } from '../lib/motion'
import { SectionHeading, StatusBlock } from '../components/UI'
import { getProfile, safeHttpUrl } from '../lib/portfolio'
import { useResource } from '../lib/useResource'
import './contact.css'

const questions = [
  ["What should I send first?","Start with a short message explaining what you need, what type of work it is, and if you already have references or rough direction in mind."],
  ["Do you work on both design and development?","Yes. Depending on the project, the work can include visual direction, UI/UX design, website structure, and frontend implementation."],
  ["Can I reach out for just design?","Yes. It does not have to be a full build. You can also reach out for design direction, website UI, branding help, or interface structure only."],
  ["What kind of projects fit best?","Websites, portfolios, landing pages, dashboards, product interfaces, and projects where digital presentation actually matters."],
]

function whatsappUrl(value) {
  const url = safeHttpUrl(value)
  if (url) return url
  const phone = String(value ?? '').trim()
  const digits = phone.replace(/\D/g, '')
  return /^\+?[\d ()-]+$/.test(phone) && /^\d{7,15}$/.test(digits) ? 'https://wa.me/' + digits : ''
}

function EmailAction({ email }) {
  const [feedback, setFeedback] = useState('')
  const address = useRef(null)
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Email address copied.')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(address.current)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      setFeedback('Email address selected. Use your device’s copy command.')
    }
  }
  return <div className="contact-email">
    <h3>Email</h3>
    <a ref={address} className="contact-address" href={'mailto:' + encodeURIComponent(email).replace('%40', '@')}>{email}</a>
    <div><button type="button" className="button secondary" onClick={copy}>Copy email</button></div>
    <span role="status">{feedback}</span>
  </div>
}

export default function Contact() {
  const profile = useResource(getProfile)
  const person = profile.data || {}
  const address = String(person.email || '').trim()
  const email = /^[^\s@?#,;<>]+@[^\s@?#,;<>]+\.[^\s@?#,;<>]+$/.test(address) ? address : ''
  const channels = [
    ['Instagram', safeHttpUrl(person.instagram), FaInstagram, '#e4405f'],
    ['LinkedIn', safeHttpUrl(person.linkedin), FaLinkedinIn, '#0a66c2'],
    ['WhatsApp', whatsappUrl(person.whatsapp), FaWhatsapp, '#25d366'],
    ['X', safeHttpUrl(person.x_url), FaXTwitter, '#fff'],
    ['GitHub', safeHttpUrl(person.github)], ['Website', safeHttpUrl(person.website)],
  ].filter(([,href]) => href)
  const socials = channels.filter(([, , Icon]) => Icon)

  return <div className="wrapper contact-page">
    <header className="contact-opening">
      <div className="page-intro"><p className="kicker">Contact</p>
        <h1 className="display-title">Let’s build something strong.</h1>
        <p className="lede">If your website, interface, or digital presence feels off, you already know it. Let’s clean it up.</p>
      </div>
      {socials.length > 0 && <div className="contact-icons">{socials.map(([label, href, icon, color]) =>
        <a key={label} className="social-tile" aria-label={label} href={href} target="_blank" rel="noreferrer"
          style={{'--brand':color}} onPointerMove={followPointer}>
          <span className="social-float"><span className="social-face">
            {createElement(icon, {'aria-hidden':true, className:'social-mark', size:36})}
            <span className="social-name" aria-hidden="true">{label}</span>
            <ArrowUpRight className="social-external" aria-hidden="true" size={15}/>
          </span></span></a>)}</div>}
    </header>
    <section className="page-section">
      <SectionHeading title="Reach out directly" />
      {profile.status !== 'ready' ? <StatusBlock status={profile.status} onRetry={profile.retry}
        message={profile.status === 'loading' ? 'Loading contact details…' : 'Couldn’t load contact details.'} />
        : !email && !channels.length ? <StatusBlock status="empty" message="No contact channels are listed." />
        : <div className="contact-channels">
          {email && <EmailAction email={email} />}
          {channels.length > 0 && <ul>{channels.map(([label, href]) =>
            <li key={label}><a href={href} target="_blank" rel="noreferrer"><strong>{label}</strong>
              <span>{label === 'WhatsApp' ? person.whatsapp : href}</span></a></li>)}</ul>}
        </div>}
    </section>
    <section className="page-section"><SectionHeading title="Before you message" />
      <div className="contact-questions">{questions.map(([question, answer]) =>
        <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
    </section>
  </div>
}
