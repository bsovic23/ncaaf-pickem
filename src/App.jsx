import { useState } from 'react'
import './App.css'
import CreateEntry from './components/CreateEntry'
import MyEntry from './components/MyEntry'
import Admin from './components/Admin'
import Standings from './components/Standings'

const sections = [
  { title: 'Instructions', description: 'Everything you need to know before kickoff.', icon: 'book', number: '01' },
  { title: 'Create Entry', description: 'Make your picks for every bowl matchup.', icon: 'pencil', number: '02' },
  { title: 'My Entry', description: 'Review your picks throughout bowl season.', icon: 'ticket', number: '03' },
  { title: 'Standings', description: 'See how your picks stack up with everyone.', icon: 'trophy', number: '04' },
]

function Icon({ name }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const paths = {
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h7M8 10h8"/></>,
    pencil: <><path d="m15.5 5.5 3 3M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2z"/><path d="M12 20h8"/></>,
    ticket: <><path d="M4 7a2 2 0 0 0 0 4v2a2 2 0 0 0 0 4v2h16v-2a2 2 0 0 1 0-4v-2a2 2 0 0 1 0-4V5H4z"/><path d="M13 7v2m0 3v2m0 3v1"/></>,
    trophy: <><path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 7H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/></>,
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true" {...common}>{paths[name]}</svg>
}

function App() {
  const [activeSection, setActiveSection] = useState(null)

  if (activeSection?.title === 'Admin') {
    return <Admin onBack={() => setActiveSection(null)} />
  }

  if (activeSection?.title === 'Create Entry') {
    return <CreateEntry onBack={() => setActiveSection(null)} />
  }

  if (activeSection?.title === 'My Entry') {
    return <MyEntry onBack={() => setActiveSection(null)} />
  }

  if (activeSection?.title === 'Standings') {
    return <Standings onBack={() => setActiveSection(null)} />
  }

  if (activeSection) {
    return (
      <main className="page-shell section-page">
        <header className="brand-row"><span className="brand-mark">BC</span><span>BOWL CHALLENGE</span></header>
        <section className="placeholder-card">
          <span className="eyebrow">COLLEGE FOOTBALL BOWL CHALLENGE</span>
          <div className="placeholder-icon"><Icon name={activeSection.icon} /></div>
          <h1>{activeSection.title}</h1>
          <p>This section is coming soon. Check back as bowl season gets closer.</p>
          <button className="back-button" onClick={() => setActiveSection(null)}><span aria-hidden="true">←</span> Back to home</button>
        </section>
      </main>
    )
  }

  return (
    <main className="page-shell">
      <header className="brand-row"><span className="brand-mark">BC</span><span>BOWL CHALLENGE</span><span className="season-tag">BOWL SEASON</span><button className="admin-nav-link" onClick={() => setActiveSection({ title: 'Admin' })}>Admin</button></header>
      <section className="home-content">
        <div className="intro">
          <span className="eyebrow">YOUR SEASON. YOUR PICKS.</span>
          <h1>College Football<br className="desktop-break" /> Bowl Challenge</h1>
          <p className="intro-copy">Make your picks. Follow every game. Own bowl season.</p>
        </div>
        <div className="section-heading"><h2>Get in the game</h2><span>CHOOSE YOUR NEXT PLAY</span></div>
        <nav className="card-grid" aria-label="Bowl challenge sections">
          {sections.map((section) => (
            <button className="nav-card" key={section.title} onClick={() => setActiveSection(section)}>
              <span className="card-top"><span className="icon-wrap"><Icon name={section.icon} /></span><span className="card-number">{section.number}</span></span>
              <span className="card-title">{section.title}</span>
              <span className="card-description">{section.description}</span>
              <span className="card-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </nav>
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default App
