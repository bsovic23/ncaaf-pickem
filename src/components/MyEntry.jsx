import { useState } from 'react'
import BowlPickSections from './BowlPickSections'
import './CreateEntry.css'

const samplePicks = { 1: 'Alabama', 2: 'Washington', 3: 'Georgia', 4: 'Notre Dame', 5: 'Penn State', 6: 'Clemson', 7: 'Oklahoma', 8: 'Auburn' }

function MyEntry({ onBack }) {
  const [entryName, setEntryName] = useState('')
  const [entryNumber, setEntryNumber] = useState('')
  const [foundEntry, setFoundEntry] = useState(null)
  const [picks, setPicks] = useState({})
  const [updated, setUpdated] = useState(false)

  function findEntry(event) {
    event.preventDefault()
    setFoundEntry({ name: entryName.trim(), number: entryNumber })
    setPicks(samplePicks)
    setUpdated(false)
  }

  function chooseWinner(gameId, teamName) {
    setPicks((currentPicks) => ({ ...currentPicks, [gameId]: teamName }))
    setUpdated(false)
  }

  function updateEntry(event) {
    event.preventDefault()
    setUpdated(true)
  }

  return (
    <main className="page-shell entry-page">
      <header className="brand-row">
        <span className="brand-mark">BC</span>
        <span>BOWL CHALLENGE</span>
        <span className="season-tag">YOUR PICKS</span>
      </header>
      <section className="entry-content">
        <button type="button" className="entry-back" onClick={onBack}><span aria-hidden="true">←</span> Back to home</button>
        {!foundEntry ? (
          <>
            <div className="entry-intro">
              <span className="eyebrow">RETURN TO YOUR PICKS</span>
              <h1>My Entry</h1>
              <p>Enter your entry details to view and update your picks.</p>
            </div>
            <form className="lookup-form" onSubmit={findEntry}>
              <div className="entry-name-field">
                <label htmlFor="lookup-entry-name">Entry Name</label>
                <input id="lookup-entry-name" type="text" value={entryName} onChange={(event) => setEntryName(event.target.value)} placeholder="Enter your entry name" required />
              </div>
              <div className="entry-name-field">
                <label htmlFor="lookup-entry-number">Entry Number</label>
                <input id="lookup-entry-number" type="text" inputMode="numeric" pattern="[0-9]+" value={entryNumber} onChange={(event) => setEntryNumber(event.target.value)} placeholder="Enter your numeric access code" required />
              </div>
              <button className="entry-submit" type="submit">Find My Entry</button>
              <p className="lookup-note">Demo mode: any non-empty entry name and numeric code will open a sample entry.</p>
            </form>
          </>
        ) : (
          <form onSubmit={updateEntry}>
            <div className="entry-intro">
              <span className="eyebrow">YOUR BOWL PICKS</span>
              <h1>My Entry</h1>
              <p>Update your picks for <strong>{foundEntry.name}</strong>.</p>
            </div>
            <BowlPickSections picks={picks} onChooseWinner={chooseWinner} />
            <div className="entry-actions">
              <button className="entry-submit" type="submit">Update Entry</button>
              {updated && <p className="entry-success" role="status">Your entry has been updated successfully.</p>}
            </div>
          </form>
        )}
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default MyEntry
