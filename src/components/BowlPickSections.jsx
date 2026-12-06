import { bowlGames } from '../data/bowlGames'

const pointCategories = [1, 2, 3, 5]

function BowlPickSections({ picks, onChooseWinner }) {
  const gamesByPoints = bowlGames.reduce((groups, game) => {
    if (!groups[game.points]) groups[game.points] = []
    groups[game.points].push(game)
    return groups
  }, {})

  return (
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
                <div className="matchup-topline"><span>MATCHUP {String(game.id).padStart(2, '0')}</span></div>
                <div className="team-options" aria-label={`Choose a winner for ${game.team1} versus ${game.team2}`}>
                  {[game.team1, game.team2].map((team, index) => {
                    const teamColor = index === 0 ? game.colorTeam1 : game.colorTeam2
                    const isSelected = picks[game.id] === team

                    return (
                      <button
                        type="button"
                        className={`team-option${isSelected ? ' selected' : ''}`}
                        key={team}
                        style={{ '--team-color': teamColor }}
                        aria-pressed={isSelected}
                        onClick={() => onChooseWinner(game.id, team)}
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
  )
}

export default BowlPickSections
