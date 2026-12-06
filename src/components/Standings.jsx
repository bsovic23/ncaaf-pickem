import { standingsEntries } from '../data/standings'
import './Standings.css'

const revealDate = 'December 10, 2026'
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
  // Picks are hidden in this front-end prototype; this date will anchor reveal logic later.
  const picksRevealed = false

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
            <p>Championship and semifinal picks will stay hidden until the competition begins and entries are locked on December 10, 2026.</p>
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
              {standingsEntries.map((entry) => (
                <tr className={entry.place === 1 ? 'first-place' : ''} key={entry.id}>
                  <td><span className="place-number">{entry.place}</span></td>
                  <th scope="row" className="entry-name-cell">{entry.entryName}</th>
                  <td className="points-cell">{entry.totalPoints}</td>
                  {pickColumns.map(([key]) => (
                    <td className="pick-cell" key={key}>
                      {picksRevealed ? entry[key] : <span className="pick-hidden"><LockIcon /><span className="sr-only">Hidden until picks reveal</span></span>}
                    </td>
                  ))}
                  <td className="correct-cell">{entry.gamesCorrect}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="standings-caption">Showing {standingsEntries.length} entries <span>•</span> Sample standings</p>
      </section>

      <footer className="page-footer"><span>LET THE BOWL GAMES BEGIN</span><span>✦ &nbsp; COLLEGE FOOTBALL &nbsp; ✦</span></footer>
    </main>
  )
}

export default Standings
