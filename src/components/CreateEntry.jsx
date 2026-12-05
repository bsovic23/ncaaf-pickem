import { useState } from 'react'
import { bowlGames } from '../data/bowlGames'
import './CreateEntry.css'

const pointCategories = [1, 2, 3, 5]

function CreateEntry({ onBack }) {
  const [entryName, setEntryName] = useState('')
  const [picks, setPicks] = useState({})

  const gamesByPoints = bowlGames.reduce((groups, game) => {
    if (!groups[game.points]) {
      groups[game.points] = []
    }

    groups[game.points].push(game)
    return groups
  }, {})

  function chooseWinner(gameId, teamName) {
    setPicks((currentPicks) => ({
      ...currentPicks,
      [gameId]: teamName,
    }))
  }

  return (
    <main className="page-shell entry-page">
      <header className="brand-row">
        <span className="brand-mark">BC</span>
        <span>BOWL CHALLENGE</span>
        <span className="season-tag">YOUR PICKS</span>
      </header>

      <section className="entry-content">
        <button className="entry-back" onClick={onBack}>
          <span aria-hidden="true">←</span> Back to home
        </button>

        <div className="entry-name-field">
          <label htmlFor="entry-name">Entry Name</label>
          <input
            id="entry-name"
            type="text"
            value={entryName}
            onChange={(event) => setEntryName(event.target.value)}
            placeholder="Enter a name for your entry"
          />
        </div>

        <div className="entry-intro">
          <span className="eyebrow">MAKE YOUR PICKS</span>
          <h1>Create Entry</h1>
          <p>Choose the team you think will win each matchup.</p>
        </div>

        <div className="point-sections">
          {pointCategories.map((points) => (
            <section className="point-section" key={points} aria-labelledby={`point-heading-${points}`}>
              <div className="point-banner">
                <h2 id={`point-heading-${points}`}>{points} Point Games</h2>
                <span>{gamesByPoints[points]?.length ?? 0} MATCHUPS</span>
              </div>
              <div className="matchup-scroll">
                {gamesByPoints[points]?.map((game) => (
                  <article className="matchup-card" key={game.id}>
                    <div className="matchup-topline">
                      <span>MATCHUP {String(game.id).padStart(2, '0')}</span>
                    </div>
                    <div className="team-options" aria-label={`Choose a winner for ${game.team1} versus ${game.team2}`}>
                      {[game.team1, game.team2].map((team, index) => {
                        const teamColor = index === 0 ? game.colorTeam1 : game.colorTeam2
                        const isSelected = picks[game.id] === team

                        return (
                          <button
                            className={`team-option${isSelected ? ' selected' : ''}`}
                            key={team}
                            style={{ '--team-color': teamColor }}
                            aria-pressed={isSelected}
                            onClick={() => chooseWinner(game.id, team)}
                          >
                            <span className="team-color-dot" />
                            <span>{team}</span>
                            <span className="pick-indicator">{isSelected ? '✓' : '+'}</span>
                          </button>
                        )
                      })}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default CreateEntry
