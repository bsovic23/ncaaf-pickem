import { playoffGames } from '../data/playoffGames'
import { buildPlayoffBracket } from '../utils/playoffBracket'
import './PlayoffBracket.css'

const bracketRounds = ['First Round', 'Quarterfinal', 'Semifinal', 'Championship']

function PlayoffBracket({ picks, onChooseWinner, title = 'Playoff Picks', requireCompleteMatchups = false, allowDeselect = false }) {
  const { games } = buildPlayoffBracket(picks)

  return (
    <section className="playoff-bracket-section" aria-labelledby="playoff-heading">
      <div className="playoff-intro">
        <span className="eyebrow">12-TEAM CFP BRACKET</span>
        <h2 id="playoff-heading">{title}</h2>
        <p>Pick each matchup winner all the way to your national champion.</p>
      </div>
      <div className="bracket-scroll" role="region" aria-label="College Football Playoff bracket" tabIndex="0">
        <div className="bracket-rounds">
          {bracketRounds.map((round) => (
            <section className={`bracket-round bracket-round-${round.toLowerCase().replaceAll(' ', '-')}`} key={round} aria-label={round}>
              <h3>{round}</h3>
              <div className="bracket-game-list">
                {games.filter((game) => game.round === round).map((game) => (
                  <article className="bracket-game" key={game.id}>
                    <div className="bracket-game-heading">
                      <span>{game.id}</span>
                      {game.id === 'C' && <span className="champion-tag">PICK CHAMPION</span>}
                    </div>
                    {['team1', 'team2'].map((slot) => {
                      const team = game.teams[slot]
                      const selected = team?.name === game.selectedTeam
                    const matchupReady = game.teams.team1 && game.teams.team2

                      return team ? (
                        <button
                          type="button"
                          className={`bracket-team${selected ? ' selected' : ''}`}
                          key={slot}
                          style={{ '--team-color': team.color }}
                          aria-pressed={selected}
                          disabled={requireCompleteMatchups && !matchupReady}
                          onClick={() => onChooseWinner(game.id, allowDeselect && selected ? null : team.name)}
                        >
                          <span className="bracket-team-dot" />
                          <span>{team.name}</span>
                          <span className="bracket-check">{selected ? '✓' : ''}</span>
                        </button>
                      ) : (
                        <div className="bracket-team bracket-team-empty" key={slot} aria-label="Team advances from earlier round">
                          <span className="bracket-team-dot" />
                          <span>Winner advances</span>
                        </div>
                      )
                    })}
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
      <p className="bracket-caption">Four top seeds receive first-round byes. Your predictions advance through the bracket automatically.</p>
      <span className="sr-only">{games.filter((game) => game.selectedTeam).length} of {playoffGames.length} playoff picks selected.</span>
    </section>
  )
}

export default PlayoffBracket
