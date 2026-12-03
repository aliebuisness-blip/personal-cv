import { ButtonLink, SectionHeading } from '../components/UI'
import portrait from './MyPic.jpeg'
import './about.css'

const pillars = [
  ["Clarity","Work should feel understandable at first glance. Strong hierarchy and clean layout make a huge difference."],
  ["Presentation","The same idea can feel average or premium depending on how well it is framed and visually structured."],
  ["Execution","Good visuals matter more when they can actually turn into a polished, working digital output."],
]
const workflow = [
  ["Understand","Start by understanding what the project actually needs to communicate, not just what looks cool in isolation."],
  ["Structure","Build section flow, layout rhythm, spacing, and hierarchy so the work feels more deliberate."],
  ["Refine","Push the details until the final result feels presentable, usable, and worth showing with confidence."],
]
const snapshot = [
  ["Design","UI/UX, websites, branding, and structured interfaces."],
  ["Build","Frontend execution and digital systems with cleaner presentation."],
  ["Taste","Focused on work that feels premium without being noisy or overdone."],
  ["Goal","Make the final output feel stronger than the average template."],
]
const focusAreas = [
  'UI/UX design with stronger structure',
  'Portfolio and business websites',
  'Brand presentation and cleaner visual direction',
  'Dashboard and system interfaces',
  'Frontend implementation for polished UI',
  'Better overall digital presentation',
]

export default function About() {
  return <article className="wrapper about-page">
    <header className="about-opening">
      <div className="page-intro">
        <p className="kicker">About</p>
        <h1 className="display-title">Clean thinking, stronger output.</h1>
        <p className="lede">I’m focused on building digital work that feels structured, presentable, and worth showing. The aim is never random decoration. It is better hierarchy, clearer communication, and digital experiences that look properly put together.</p>
        <div className="actions"><ButtonLink to="/work">View my work</ButtonLink>
          <ButtonLink to="/contact" className="secondary">Get in touch</ButtonLink></div>
      </div>
      <figure><img src={portrait} alt="Ali Abdullah" />
        <figcaption><strong>I care about how things feel before I care about how they flex.</strong>
          <p>Clean thinking. Better visuals. Stronger presentation.</p></figcaption>
      </figure>
    </header>
    <section className="page-section">
      <SectionHeading title="The way I approach digital work" />
      <div className="about-story"><div>
        <p>My focus sits between design, branding, and execution. I care about how something looks, but also how it feels, how it is presented, and whether it actually looks ready for real use.</p>
        <p>I like digital work that feels intentional. Good spacing, better hierarchy, stronger visual rhythm, cleaner UI, and a sense that someone actually thought through the whole output.</p>
        <p>That is why I naturally move between UI/UX, branding, websites, systems, and frontend implementation. I don’t like work that feels disconnected. I prefer when the whole thing feels unified.</p>
        <p>The goal is simple: build things that feel stronger, cleaner, and more confident than the average portfolio template or random design drop.</p>
      </div><aside><h3>Focus areas</h3><ul>{focusAreas.map(area => <li key={area}>{area}</li>)}</ul></aside></div>
    </section>
    <section className="page-section">
      <SectionHeading title="What matters most in my work" />
      <div className="about-pillars">{pillars.map(([title, description]) =>
        <div key={title}><h3>{title}</h3><p>{description}</p></div>)}</div>
    </section>
    <section className="page-section">
      <SectionHeading title="How I usually move through a project" />
      <ol className="about-timeline">{workflow.map(([title, description]) =>
        <li key={title}><h3>{title}</h3><p>{description}</p></li>)}</ol>
    </section>
    <section className="page-section">
      <SectionHeading title="A quick read of what I bring" />
      <dl className="about-snapshot">{snapshot.map(([title, description]) =>
        <div key={title}><dt>{title}</dt><dd>{description}</dd></div>)}</dl>
    </section>
  </article>
}
