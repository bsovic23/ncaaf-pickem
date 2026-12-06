import { useEffect, useState } from 'react'
import './Standings.css'

const pickColumns = [
  ['champ', 'Champ'],
  ['semi1', 'Semi 1'],
  ['semi2', 'Semi 2'],
  ['semi3', 'Semi 3'],
  ['semi4', 'Semi 4'],
]

function LockIcon() {
  return (
    <svg className="standings-lock-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <rect x="4" y="8" width="12" height="9" rx="2" />
      <path d="M6.5 8V5.8a3.5 3.5 0 0 1 7 0V8M10 11.5v2" />
    </svg>
  )
}

function Standings({ onBack }) {
  const [standings, setStandings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    const controller = new AbortController()

    async function loadStandings() {
      try {
        const response = await fetch('/api/standings', { signal: controller.signal })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.error || 'Unable to load standings.')
        setStandings(result)
      } catch (error) {
        if (error.name !== 'AbortError') setErrorMessage(error.message || 'Unable to load standings.')
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadStandings()
    return () => controller.abort()
  }, [])

  const entries = standings?.entries ?? []
  const picksRevealed = standings?.picksRevealed ?? false
  const revealDate = standings?.revealDate ?? 'Loading…'

  return (
    <main className="page-shell standings-page">
      <header className="brand-row">
        <span className="brand-mark">BC</span>
        <span>BOWL CHALLENGE</span>
        <span className="season-tag">LEADERBOARD</span>
      </header>

      <section className="standings-content">
        <button type="button" className="entry-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to home
        </button>

        <div className="standings-heading">
          <span className="eyebrow">BOWL SEASON LEADERBOARD</span>
          <h1>Standings</h1>
          <p>See how your picks stack up with everyone.</p>
        </div>

        <aside className="picks-notice" aria-label={`Picks reveal ${revealDate}`}>
          <div className="notice-lock"><LockIcon /></div>
          <div>
            <span className="notice-label">PICKS REVEAL</span>
            <h2>{revealDate}</h2>
            <p>{picksRevealed
              ? 'Championship and semifinal picks are now visible.'
              : 'Championship and semifinal picks stay hidden until the reveal date.'}</p>
          </div>
        </aside>

        <div className="standings-table-wrap" role="region" aria-label="Standings table" tabIndex="0">
          <table className="standings-table">
            <thead>
              <tr>
                <th scope="col">Place</th>
                <th scope="col">Entry Name</th>
                <th scope="col">Total Points</th>
                {pickColumns.map(([, label]) => <th scope="col" key={label}>{label}</th>)}
                <th scope="col">Games Correct</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td className="standings-message" colSpan="9">Loading submitted entries…</td></tr>
              ) : errorMessage ? (
                <tr><td className="standings-message standings-error" colSpan="9" role="alert">{errorMessage}</td></tr>
              ) : entries.length === 0 ? (
                <tr><td className="standings-message" colSpan="9">No submitted entries yet.</td></tr>
              ) : entries.map((entry) => (
                <tr key={entry.id}>
                  <td><span className="place-number">{entry.place}</span></td>
                  <th scope="row" className="entry-name-cell">{entry.entryName}</th>
                  <td className="points-cell">-</td>
                  {pickColumns.map(([key]) => (
                    <td className="pick-cell" key={key}>
                      {picksRevealed && entry.picks?.[key]
                        ? entry.picks[key]
                        : <span className="pick-hidden"><LockIcon /><span className="sr-only">Hidden until picks reveal</span></span>}
                    </td>
                  ))}
                  <td className="correct-cell">-</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="standings-caption">
          {loading || errorMessage ? ' ' : `Showing ${entries.length} submitted ${entries.length === 1 ? 'entry' : 'entries'}`}
          {!loading && !errorMessage && entries.length > 0 && <><span>•</span> Place is provisional by submission time; scoring is not available yet.</>}
        </p>
      </section>

      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default Standings
