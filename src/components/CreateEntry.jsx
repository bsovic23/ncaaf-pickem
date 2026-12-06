import { useState } from 'react'
import { playoffGames } from '../data/playoffGames'
import { buildPlayoffBracket } from '../utils/playoffBracket'
import BowlPickSections from './BowlPickSections'
import PlayoffBracket from './PlayoffBracket'
import './CreateEntry.css'

function CreateEntry({ onBack }) {
  const [entryName, setEntryName] = useState('')
  const [entryNumber, setEntryNumber] = useState('')
  const [bowlPicks, setBowlPicks] = useState({})
  const [playoffPicks, setPlayoffPicks] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  function chooseWinner(gameId, teamName) {
    setBowlPicks((currentPicks) => ({ ...currentPicks, [gameId]: teamName }))
    setSubmitted(false)
    setSubmitError('')
  }

  function choosePlayoffWinner(gameId, teamName) {
    setPlayoffPicks((currentPicks) => buildPlayoffBracket({ ...currentPicks, [gameId]: teamName }).validPicks)
    setSubmitted(false)
    setSubmitError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setSubmitted(false)
    setSubmitError('')

    const validPlayoffPicks = buildPlayoffBracket(playoffPicks).validPicks
    if (Object.keys(validPlayoffPicks).length !== playoffGames.length) {
      setSubmitting(false)
      setSubmitError('Complete every CFP bracket matchup before submitting your entry.')
      return
    }

    try {
      const response = await fetch('/api/entries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryName: entryName.trim(), entryNumber, bowlPicks, playoffPicks: validPlayoffPicks }),
      })
      const result = await response.json().catch(() => ({}))

      if (!response.ok) {
        throw new Error(result.error || 'Unable to submit your entry. Please try again.')
      }

      setSubmitted(true)
    } catch (error) {
      setSubmitError(error.message || 'Unable to reach the server. Make sure the backend is running and try again.')
    } finally {
      setSubmitting(false)
    }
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
            <input id="create-entry-name" type="text" value={entryName} onChange={(event) => { setEntryName(event.target.value); setSubmitted(false); setSubmitError('') }} placeholder="Enter a name for your entry" required />
          </div>
          <div className="entry-name-field">
            <label htmlFor="create-entry-number">Entry Number</label>
            <input id="create-entry-number" type="text" inputMode="numeric" pattern="[0-9]+" value={entryNumber} onChange={(event) => { setEntryNumber(event.target.value); setSubmitted(false); setSubmitError('') }} placeholder="Create a numeric access code" required />
          </div>
        </div>

        <section aria-labelledby="bowl-picks-heading">
          <h2 className="bowl-picks-heading" id="bowl-picks-heading">Bowl Game Picks</h2>
          <BowlPickSections picks={bowlPicks} onChooseWinner={chooseWinner} />
        </section>
        <PlayoffBracket picks={playoffPicks} onChooseWinner={choosePlayoffWinner} />
        <div className="entry-actions">
          <button className="entry-submit" type="submit" disabled={submitting}>{submitting ? 'Submitting…' : 'Submit Entry'}</button>
          {submitted && <p className="entry-success" role="status">Entry submitted successfully.</p>}
          {submitError && <p className="entry-error" role="alert">{submitError}</p>}
        </div>
      </form>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default CreateEntry
