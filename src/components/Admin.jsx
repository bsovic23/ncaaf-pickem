import { useEffect, useState } from 'react'
import { bowlGames } from '../data/bowlGames'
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

function Admin({ onBack }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [passwordMessage, setPasswordMessage] = useState('')
  const [winners, setWinners] = useState(readSavedWinners)

  const gamesByPoints = bowlGames.reduce((groups, game) => {
    if (!groups[game.points]) {
      groups[game.points] = []
    }

    groups[game.points].push(game)
    return groups
  }, {})

  useEffect(() => {
    try {
      window.localStorage.setItem(resultsStorageKey, JSON.stringify(winners))
    } catch {
      // The selections still work for this session if browser storage is unavailable.
    }
  }, [winners])

  function handlePasswordSubmit(event) {
    event.preventDefault()

    if (!password.trim()) {
      setPasswordMessage('Enter any non-empty value to continue in this demo.')
      return
    }

    setPassword('')
    setPasswordMessage('')
    setIsAuthenticated(true)
  }

  function chooseWinner(gameId, teamName) {
    setWinners((currentWinners) => ({
      ...currentWinners,
      [gameId]: teamName,
    }))
  }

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
            <p className="admin-login-copy">Enter your password to manage bowl game results.</p>
            <form onSubmit={handlePasswordSubmit}>
              <label htmlFor="admin-password">Password</label>
              <input
                autoComplete="current-password"
                id="admin-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter password"
              />
              {passwordMessage && <p className="admin-error" role="alert">{passwordMessage}</p>}
              <button className="admin-submit" type="submit">Continue</button>
            </form>
            <p className="demo-note">Temporary demo: any non-empty value opens Admin. This does not verify identity.</p>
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
        <button className="season-tag admin-sign-out" onClick={() => setIsAuthenticated(false)}>SIGN OUT</button>
      </header>

      <section className="admin-content">
        <button className="entry-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to home
        </button>
        <div className="admin-heading">
          <span className="eyebrow">ADMINISTRATOR</span>
          <h1>Manage Results</h1>
          <p>Select the winner of each matchup. Results save automatically on this device.</p>
        </div>

        <div className="admin-point-sections">
          {pointCategories.map((points) => (
            <section className="admin-point-section" key={points} aria-labelledby={`admin-point-heading-${points}`}>
              <div className="admin-point-banner">
                <h2 id={`admin-point-heading-${points}`}>{points} Point Games</h2>
                <span>{gamesByPoints[points]?.length ?? 0} MATCHUPS</span>
              </div>
              <div className="admin-matchup-scroll">
                {gamesByPoints[points]?.map((game) => {
                  const savedWinner = winners[game.id]
                  const hasWinner = savedWinner === game.team1 || savedWinner === game.team2

                  return (
                    <article className="admin-matchup-card" key={game.id}>
                      <div className="admin-matchup-topline">
                        <span>MATCHUP {String(game.id).padStart(2, '0')}</span>
                        <span className={hasWinner ? 'result-decided' : 'result-pending'}>
                          {hasWinner ? 'DECIDED' : 'PENDING'}
                        </span>
                      </div>
                      <div className="admin-team-options" aria-label={`Select the winner of ${game.team1} versus ${game.team2}`}>
                        {[game.team1, game.team2].map((team, index) => {
                          const teamColor = index === 0 ? game.colorTeam1 : game.colorTeam2
                          const isWinner = savedWinner === team

                          return (
                            <button
                              className={`admin-team-option${isWinner ? ' winner-selected' : ''}`}
                              key={team}
                              style={{ '--team-color': teamColor }}
                              aria-pressed={isWinner}
                              onClick={() => chooseWinner(game.id, team)}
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
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default Admin
