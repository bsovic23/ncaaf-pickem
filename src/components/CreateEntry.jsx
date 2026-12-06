import { useState } from 'react'
import BowlPickSections from './BowlPickSections'
import './CreateEntry.css'

function CreateEntry({ onBack }) {
  const [entryName, setEntryName] = useState('')
  const [entryNumber, setEntryNumber] = useState('')
  const [picks, setPicks] = useState({})
  const [submitted, setSubmitted] = useState(false)

  function chooseWinner(gameId, teamName) {
    setPicks((currentPicks) => ({ ...currentPicks, [gameId]: teamName }))
    setSubmitted(false)
  }

  function handleSubmit(event) {
    event.preventDefault()
    setSubmitted(true)
  }

  return (
    <main className="page-shell entry-page">
      <header className="brand-row">
        <span className="brand-mark">BC</span>
        <span>BOWL CHALLENGE</span>
        <span className="season-tag">YOUR PICKS</span>
      </header>

      <form className="entry-content" onSubmit={handleSubmit}>
        <button type="button" className="entry-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to home
        </button>

        <div className="entry-intro">
          <span className="eyebrow">MAKE YOUR PICKS</span>
          <h1>Create Entry</h1>
          <p>Choose the team you think will win each matchup.</p>
        </div>

        <div className="entry-credentials">
          <div className="entry-name-field">
            <label htmlFor="create-entry-name">Entry Name</label>
            <input id="create-entry-name" type="text" value={entryName} onChange={(event) => { setEntryName(event.target.value); setSubmitted(false) }} placeholder="Enter a name for your entry" required />
          </div>
          <div className="entry-name-field">
            <label htmlFor="create-entry-number">Entry Number</label>
            <input id="create-entry-number" type="text" inputMode="numeric" pattern="[0-9]+" value={entryNumber} onChange={(event) => { setEntryNumber(event.target.value); setSubmitted(false) }} placeholder="Create a numeric access code" required />
          </div>
        </div>

        <BowlPickSections picks={picks} onChooseWinner={chooseWinner} />
        <div className="entry-actions">
          <button className="entry-submit" type="submit">Submit Entry</button>
          {submitted && <p className="entry-success" role="status">Entry submitted successfully.</p>}
        </div>
      </form>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default CreateEntry
