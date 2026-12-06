import { useState } from 'react'
import BowlPickSections from './BowlPickSections'
import PlayoffBracket from './PlayoffBracket'
import { buildPlayoffBracket } from '../utils/playoffBracket'
import { playoffGames } from '../data/playoffGames'
import './CreateEntry.css'

function MyEntry({ onBack }) {
  const [entryName, setEntryName] = useState('')
  const [entryNumber, setEntryNumber] = useState('')
  const [foundEntry, setFoundEntry] = useState(null)
  const [bowlPicks, setBowlPicks] = useState({})
  const [playoffPicks, setPlayoffPicks] = useState({})
  const [loading, setLoading] = useState(false)
  const [updated, setUpdated] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  function chooseBowlWinner(gameId, teamName) {
    setBowlPicks((current) => ({ ...current, [gameId]: teamName }))
    setUpdated(false)
    setErrorMessage('')
  }

  function choosePlayoffWinner(gameId, teamName) {
    setPlayoffPicks((current) => buildPlayoffBracket({ ...current, [gameId]: teamName }).validPicks)
    setUpdated(false)
    setErrorMessage('')
  }

  async function findEntry(event) {
    event.preventDefault()
    setLoading(true)
    setErrorMessage('')
    setUpdated(false)

    try {
      const response = await fetch('/api/entries/lookup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entryName: entryName.trim(), entryNumber }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Unable to find that entry.')

      const entry = result.entry
      setFoundEntry({ id: entry.id, name: entry.entryName })
      setBowlPicks(entry.bowlPicks || {})
      setPlayoffPicks(buildPlayoffBracket(entry.playoffPicks || {}).validPicks)
    } catch (error) {
      setErrorMessage(error.message || 'Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function updateEntry(event) {
    event.preventDefault()
    const validPlayoffPicks = buildPlayoffBracket(playoffPicks).validPicks
    if (Object.keys(validPlayoffPicks).length !== playoffGames.length) {
      setErrorMessage('Complete every CFP bracket matchup before updating your entry.')
      setUpdated(false)
      return
    }

    setLoading(true)
    setErrorMessage('')
    setUpdated(false)

    try {
      const response = await fetch(`/api/entries/${encodeURIComponent(foundEntry.id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entryName: foundEntry.name,
          entryNumber,
          bowlPicks,
          playoffPicks: validPlayoffPicks,
        }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Unable to update your entry.')
      setUpdated(true)
    } catch (error) {
      setErrorMessage(error.message || 'Unable to reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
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
                <input id="lookup-entry-number" type="password" inputMode="numeric" pattern="[0-9]+" value={entryNumber} onChange={(event) => setEntryNumber(event.target.value)} placeholder="Enter your numeric access code" required />
              </div>
              <button className="entry-submit" type="submit" disabled={loading}>{loading ? 'Finding Entry…' : 'Find My Entry'}</button>
              {errorMessage && <p className="entry-error" role="alert">{errorMessage}</p>}
            </form>
          </>
        ) : (
          <form onSubmit={updateEntry}>
            <div className="entry-intro">
              <span className="eyebrow">YOUR BOWL PICKS & CFP BRACKET</span>
              <h1>My Entry</h1>
              <p>Update the picks for <strong>{foundEntry.name}</strong>.</p>
            </div>
            <section aria-labelledby="my-bowl-picks-heading">
              <h2 className="bowl-picks-heading" id="my-bowl-picks-heading">Bowl Game Picks</h2>
              <BowlPickSections picks={bowlPicks} onChooseWinner={chooseBowlWinner} />
            </section>
            <PlayoffBracket picks={playoffPicks} onChooseWinner={choosePlayoffWinner} />
            <div className="entry-actions">
              <button className="entry-submit" type="submit" disabled={loading}>{loading ? 'Updating…' : 'Update Entry'}</button>
              {updated && <p className="entry-success" role="status">Your entry has been updated successfully.</p>}
              {errorMessage && <p className="entry-error" role="alert">{errorMessage}</p>}
            </div>
          </form>
        )}
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default MyEntry
