import { useEffect, useState } from 'react'
import { bowlGames } from '../data/bowlGames'
import { playoffGames } from '../data/playoffGames'
import { buildPlayoffBracket } from '../utils/playoffBracket'
import BowlPickSections from './BowlPickSections'
import PlayoffBracket from './PlayoffBracket'
import './Admin.css'

const pointCategories = [1, 2, 3, 5]
const resultsStorageKey = 'bowlChallengeAdminResults'

function readSavedWinners() {
  try {
    const savedResults = window.localStorage.getItem(resultsStorageKey)
    return savedResults ? JSON.parse(savedResults) : {}
  } catch {
    return {}
  }
}

async function readResponse(response) {
  return response.json().catch(() => ({}))
}

function Admin({ onBack }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [adminPassword, setAdminPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)
  const [bowlResults, setBowlResults] = useState({})
  const [playoffResults, setPlayoffResults] = useState({})
  const [resultsLoading, setResultsLoading] = useState(false)
  const [resultsSaving, setResultsSaving] = useState(false)
  const [resultsDirty, setResultsDirty] = useState(false)
  const [resultsMessage, setResultsMessage] = useState('')
  const [resultsError, setResultsError] = useState('')
  const [entries, setEntries] = useState([])
  const [entriesLoading, setEntriesLoading] = useState(false)
  const [entrySearch, setEntrySearch] = useState('')
  const [selectedEntry, setSelectedEntry] = useState(null)
  const [bowlPicks, setBowlPicks] = useState({})
  const [playoffPicks, setPlayoffPicks] = useState({})
  const [entrySaving, setEntrySaving] = useState(false)
  const [entryMessage, setEntryMessage] = useState('')
  const [entryError, setEntryError] = useState('')

  const gamesByPoints = bowlGames.reduce((groups, game) => {
    if (!groups[game.points]) groups[game.points] = []
    groups[game.points].push(game)
    return groups
  }, {})

  useEffect(() => {
    if (!isAuthenticated || !adminPassword) return undefined
    const controller = new AbortController()

    async function loadEntries() {
      setEntriesLoading(true)
      setEntryError('')
      try {
        const response = await fetch('/api/admin/entries', {
          headers: { 'x-admin-password': adminPassword },
          signal: controller.signal,
        })
        const result = await readResponse(response)
        if (!response.ok) throw new Error(result.error || 'Unable to load submitted entries.')
        setEntries(result.entries ?? [])
      } catch (error) {
        if (error.name !== 'AbortError') setEntryError(error.message || 'Unable to load submitted entries.')
      } finally {
        if (!controller.signal.aborted) setEntriesLoading(false)
      }
    }

    loadEntries()
    return () => controller.abort()
  }, [isAuthenticated, adminPassword])

  useEffect(() => {
    if (!isAuthenticated || !adminPassword) return undefined
    const controller = new AbortController()

    async function loadResults() {
      setResultsLoading(true)
      setResultsError('')
      try {
        const response = await fetch('/api/admin/results', {
          headers: { 'x-admin-password': adminPassword },
          signal: controller.signal,
        })
        const result = await readResponse(response)
        if (!response.ok) throw new Error(result.error || 'Unable to load actual results.')

        const savedBowlResults = result.results?.bowlResults ?? {}
        const savedPlayoffResults = buildPlayoffBracket(result.results?.playoffResults ?? {}).validPicks
        setBowlResults(savedBowlResults)
        setPlayoffResults(savedPlayoffResults)
        setResultsDirty(false)

        if (Object.keys(savedBowlResults).length === 0 && Object.keys(savedPlayoffResults).length === 0) {
          const legacyResults = readSavedWinners()
          const migratedBowlResults = Object.fromEntries(Object.entries(legacyResults).filter(([gameId, team]) => {
            const game = bowlGames.find((item) => String(item.id) === String(gameId))
            return game && [game.team1, game.team2].includes(team)
          }))

          if (Object.keys(migratedBowlResults).length > 0) {
            const migrationResponse = await fetch('/api/admin/results', {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json', 'x-admin-password': adminPassword },
              body: JSON.stringify({ bowlResults: migratedBowlResults, playoffResults: {} }),
              signal: controller.signal,
            })
            const migration = await readResponse(migrationResponse)
            if (!migrationResponse.ok) throw new Error(migration.error || 'Unable to migrate saved bowl results.')
            setBowlResults(migration.results?.bowlResults ?? migratedBowlResults)
            window.localStorage.removeItem(resultsStorageKey)
            setResultsDirty(false)
            setResultsMessage('Saved bowl results were moved to MongoDB.')
          }
        }
      } catch (error) {
        if (error.name !== 'AbortError') setResultsError(error.message || 'Unable to load actual results.')
      } finally {
        if (!controller.signal.aborted) setResultsLoading(false)
      }
    }

    loadResults()
    return () => controller.abort()
  }, [isAuthenticated, adminPassword])

  async function handlePasswordSubmit(event) {
    event.preventDefault()
    setLoggingIn(true)
    setPasswordMessage('')

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      })
      const result = await readResponse(response)
      if (!response.ok) throw new Error(result.error || 'Admin sign-in failed.')

      setAdminPassword(password)
      setPassword('')
      setIsAuthenticated(true)
    } catch (error) {
      setPasswordMessage(error.message || 'Unable to reach the server.')
    } finally {
      setLoggingIn(false)
    }
  }

  function signOut() {
    setAdminPassword('')
    setIsAuthenticated(false)
    setSelectedEntry(null)
    setEntries([])
  }

  function chooseBowlResult(gameId, teamName) {
    setBowlResults((currentResults) => {
      const nextResults = { ...currentResults }
      if (nextResults[gameId] === teamName) delete nextResults[gameId]
      else nextResults[gameId] = teamName
      return nextResults
    })
    setResultsDirty(true)
    setResultsMessage('')
    setResultsError('')
  }

  function choosePlayoffResult(gameId, teamName) {
    setPlayoffResults((currentResults) => {
      const nextResults = { ...currentResults }
      if (teamName === null) delete nextResults[gameId]
      else nextResults[gameId] = teamName
      return buildPlayoffBracket(nextResults).validPicks
    })
    setResultsDirty(true)
    setResultsMessage('')
    setResultsError('')
  }

  async function saveActualResults() {
    setResultsSaving(true)
    setResultsMessage('')
    setResultsError('')
    const validPlayoffResults = buildPlayoffBracket(playoffResults).validPicks

    try {
      const response = await fetch('/api/admin/results', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'x-admin-password': adminPassword },
        body: JSON.stringify({ bowlResults, playoffResults: validPlayoffResults }),
      })
      const result = await readResponse(response)
      if (!response.ok) throw new Error(result.error || 'Unable to save actual results.')

      setBowlResults(result.results?.bowlResults ?? bowlResults)
      setPlayoffResults(buildPlayoffBracket(result.results?.playoffResults ?? validPlayoffResults).validPicks)
      setResultsDirty(false)
      setResultsMessage('Admin answers saved to MongoDB.')
    } catch (error) {
      setResultsError(error.message || 'Unable to reach the server.')
    } finally {
      setResultsSaving(false)
    }
  }

  function chooseBowlPick(gameId, teamName) {
    setBowlPicks((current) => ({ ...current, [gameId]: teamName }))
    setEntryMessage('')
    setEntryError('')
  }

  function choosePlayoffPick(gameId, teamName) {
    setPlayoffPicks((current) => buildPlayoffBracket({ ...current, [gameId]: teamName }).validPicks)
    setEntryMessage('')
    setEntryError('')
  }

  function selectEntry(entry) {
    setSelectedEntry(entry)
    setBowlPicks(entry.bowlPicks ?? {})
    setPlayoffPicks(buildPlayoffBracket(entry.playoffPicks ?? {}).validPicks)
    setEntryMessage('')
    setEntryError('')
  }

  async function saveEntry() {
    if (!selectedEntry) return
    const validPlayoffPicks = buildPlayoffBracket(playoffPicks).validPicks
    if (Object.keys(validPlayoffPicks).length !== playoffGames.length) {
      setEntryMessage('')
      setEntryError('Complete every CFP bracket matchup before saving.')
      return
    }

    setEntrySaving(true)
    setEntryMessage('')
    setEntryError('')
    try {
      const response = await fetch(`/api/admin/entries/${encodeURIComponent(selectedEntry.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-password': adminPassword,
        },
        body: JSON.stringify({ bowlPicks, playoffPicks: validPlayoffPicks }),
      })
      const result = await readResponse(response)
      if (!response.ok) throw new Error(result.error || 'Unable to save this entry.')

      const savedEntry = { ...selectedEntry, bowlPicks, playoffPicks: validPlayoffPicks }
      setEntries((current) => current.map((entry) => entry.id === savedEntry.id ? savedEntry : entry))
      setSelectedEntry(savedEntry)
      setEntryMessage('Entry picks saved successfully.')
    } catch (error) {
      setEntryError(error.message || 'Unable to reach the server.')
    } finally {
      setEntrySaving(false)
    }
  }

  const filteredEntries = entries.filter((entry) => entry.entryName.toLowerCase().includes(entrySearch.trim().toLowerCase()))
  const loadedPlayoffPickCount = Object.keys(buildPlayoffBracket(playoffPicks).validPicks).length

  if (!isAuthenticated) {
    return (
      <main className="page-shell admin-page">
        <header className="brand-row">
          <span className="brand-mark">BC</span>
          <span>BOWL CHALLENGE</span>
          <span className="season-tag">ADMIN</span>
        </header>
        <section className="admin-login">
          <button className="entry-back" onClick={onBack}>
            <span aria-hidden="true">←</span> Back to home
          </button>
          <div className="admin-login-card">
            <span className="eyebrow">ADMINISTRATOR</span>
            <h1>Admin access</h1>
            <p className="admin-login-copy">Enter the administrator password to manage entries and bowl game results.</p>
            <form onSubmit={handlePasswordSubmit}>
              <label htmlFor="admin-password">Password</label>
              <input
                autoComplete="current-password"
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
                required
              />
              {passwordMessage && <p className="admin-error" role="alert">{passwordMessage}</p>}
              <button className="admin-submit" type="submit" disabled={loggingIn}>{loggingIn ? 'Checking…' : 'Continue'}</button>
            </form>
            <p className="demo-note">Set ADMIN_PASSWORD in server/.env to enable Admin access.</p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="page-shell admin-page">
      <header className="brand-row">
        <span className="brand-mark">BC</span>
        <span>BOWL CHALLENGE</span>
        <button className="season-tag admin-sign-out" onClick={signOut}>SIGN OUT</button>
      </header>

      <section className="admin-content">
        <button className="entry-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to home
        </button>
        <div className="admin-heading">
          <span className="eyebrow">ADMINISTRATOR</span>
          <h1>Manage Entries &amp; Results</h1>
          <p>Review submitted picks and manage bowl game results.</p>
        </div>

        <section className="admin-entry-management" aria-labelledby="admin-entries-heading">
          <div className="admin-section-heading">
            <h2 id="admin-entries-heading">Submitted Entries</h2>
            <span>{entries.length} ENTRIES</span>
          </div>
          <div className="admin-entry-browser">
            <div className="admin-entry-list-panel">
              <label htmlFor="admin-entry-search">Search by entry name</label>
              <input id="admin-entry-search" type="search" value={entrySearch} onChange={(event) => setEntrySearch(event.target.value)} placeholder="Search entries" />
              <div className="admin-entry-list" aria-label="Submitted entries">
                {entriesLoading ? <p className="admin-entry-empty">Loading entries…</p>
                  : filteredEntries.length === 0 ? <p className="admin-entry-empty">{entries.length ? 'No matching entries.' : 'No submitted entries found.'}</p>
                    : filteredEntries.map((entry) => (
                      <button
                        type="button"
                        className={`admin-entry-option${selectedEntry?.id === entry.id ? ' selected' : ''}`}
                        key={entry.id}
                        onClick={() => selectEntry(entry)}
                      >
                        <span>{entry.entryName}</span>
                        <span className="admin-entry-date">{entry.submittedAt ? new Date(entry.submittedAt).toLocaleDateString() : 'Date unavailable'}</span>
                      </button>
                    ))}
              </div>
            </div>

            {selectedEntry ? (
              <div className="admin-entry-editor">
                <div className="admin-entry-editor-heading">
                  <span className="eyebrow">EDIT SUBMITTED ENTRY</span>
                  <h3>{selectedEntry.entryName}</h3>
                </div>
                <div className="admin-entry-bracket-heading">
                  <span>CFP PLAYOFF BRACKET</span>
                  <span>{loadedPlayoffPickCount} OF {playoffGames.length} PICKS LOADED</span>
                </div>
                <PlayoffBracket picks={playoffPicks} onChooseWinner={choosePlayoffPick} title="CFP Playoff Bracket" />
                <section aria-labelledby="admin-entry-bowl-heading">
                  <h4 className="admin-subsection-heading" id="admin-entry-bowl-heading">Bowl Game Picks</h4>
                  <BowlPickSections picks={bowlPicks} onChooseWinner={chooseBowlPick} />
                </section>
                <div className="admin-entry-save-row">
                  <button className="admin-submit admin-save-entry" type="button" onClick={saveEntry} disabled={entrySaving}>
                    {entrySaving ? 'Saving…' : 'Save Entry Changes'}
                  </button>
                  {entryMessage && <p className="admin-entry-success" role="status">{entryMessage}</p>}
                  {entryError && <p className="admin-error" role="alert">{entryError}</p>}
                </div>
              </div>
            ) : <p className="admin-entry-placeholder">Select a submitted entry to review its bowl picks and CFP bracket.</p>}
          </div>
          {entryError && !selectedEntry && <p className="admin-error" role="alert">{entryError}</p>}
        </section>

        <section className="admin-results-section" aria-labelledby="admin-results-heading">
          <div className="admin-section-heading">
            <h2 id="admin-results-heading">Admin Answers</h2>
            <span>{resultsLoading ? 'LOADING' : 'MONGODB SAVED'}</span>
          </div>
          <p className="admin-results-copy">Enter actual bowl and CFP game winners. Click a selected winner again to clear it. Save changes to MongoDB.</p>
          <div className="admin-point-sections">
            {pointCategories.map((points) => (
              <section className="admin-point-section" key={points} aria-labelledby={`admin-point-heading-${points}`}>
                <div className="admin-point-banner">
                  <h3 id={`admin-point-heading-${points}`}>{points} Point Games</h3>
                  <span>{gamesByPoints[points]?.length ?? 0} MATCHUPS</span>
                </div>
                <div className="admin-matchup-scroll">
                  {gamesByPoints[points]?.map((game) => {
                    const savedWinner = bowlResults[game.id]
                    const hasWinner = savedWinner === game.team1 || savedWinner === game.team2

                    return (
                      <article className="admin-matchup-card" key={game.id}>
                        <div className="admin-matchup-topline">
                          <span>MATCHUP {String(game.id).padStart(2, '0')}</span>
                          <span className={hasWinner ? 'result-decided' : 'result-pending'}>{hasWinner ? 'DECIDED' : 'NO WINNER SELECTED'}</span>
                        </div>
                        <div className="admin-team-options" aria-label={`Select the winner of ${game.team1} versus ${game.team2}`}>
                          {[game.team1, game.team2].map((team, index) => {
                            const teamColor = index === 0 ? game.colorTeam1 : game.colorTeam2
                            const isWinner = savedWinner === team

                            return (
                              <button
                                type="button"
                                className={`admin-team-option${isWinner ? ' winner-selected' : ''}`}
                                key={team}
                                style={{ '--team-color': teamColor }}
                                aria-pressed={isWinner}
                                onClick={() => chooseBowlResult(game.id, team)}
                              >
                                <span className="admin-team-color-dot" />
                                <span>{team}</span>
                                <span className="admin-pick-indicator">{isWinner ? '✓' : '+'}</span>
                              </button>
                            )
                          })}
                        </div>
                      </article>
                    )
                  })}
                </div>
              </section>
            ))}
          </div>
          <section className="admin-actual-playoff-results" aria-labelledby="admin-cfp-results-heading">
            <div className="admin-section-heading">
              <h3 id="admin-cfp-results-heading">CFP Playoff Results</h3>
              <span>{Object.keys(buildPlayoffBracket(playoffResults).validPicks).length} OF {playoffGames.length} DECIDED</span>
            </div>
            <PlayoffBracket picks={playoffResults} onChooseWinner={choosePlayoffResult} title="Enter Actual CFP Winners" requireCompleteMatchups allowDeselect />
          </section>
          <div className="admin-results-save-row">
            <button className="admin-submit admin-save-entry" type="button" onClick={saveActualResults} disabled={resultsLoading || resultsSaving}>
              {resultsSaving ? 'Saving…' : resultsDirty ? 'Save Admin Answers' : 'Save Admin Answers'}
            </button>
            {resultsMessage && <p className="admin-entry-success" role="status">{resultsMessage}</p>}
            {resultsError && <p className="admin-error" role="alert">{resultsError}</p>}
          </div>
        </section>
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default Admin
