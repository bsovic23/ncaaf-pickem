import { playoffGames } from '../data/playoffGames.js'

export function buildPlayoffBracket(picks = {}) {
  const teamsByGame = new Map(playoffGames.map((game) => [game.id, {
    team1: game.team1 ? { name: game.team1, color: game.colorTeam1 } : null,
    team2: game.team2 ? { name: game.team2, color: game.colorTeam2 } : null,
  }]))
  const validPicks = {}

  playoffGames.forEach((game) => {
    const slots = teamsByGame.get(game.id)
    const selectedTeam = picks[game.id]
    if (typeof selectedTeam !== 'string' || selectedTeam.length === 0) return

    const pickedSlot = ['team1', 'team2'].find((slot) => slots[slot]?.name === selectedTeam)

    if (!pickedSlot) return

    validPicks[game.id] = selectedTeam
    if (game.nextGameId && game.nextGameSlot) {
      teamsByGame.get(game.nextGameId)[game.nextGameSlot] = slots[pickedSlot]
    }
  })

  const games = playoffGames.map((game) => ({
    ...game,
    teams: teamsByGame.get(game.id),
    selectedTeam: validPicks[game.id] ?? null,
  }))

  return { games, validPicks }
}

export function validateCompletePlayoffPicks(picks) {
  if (!picks || typeof picks !== 'object' || Array.isArray(picks)) {
    return 'CFP bracket selections are required.'
  }

  const gameIds = new Set(playoffGames.map((game) => game.id))
  const unknownGame = Object.keys(picks).find((gameId) => !gameIds.has(gameId))
  if (unknownGame) return `Unknown CFP game ${unknownGame}.`

  const validPicks = buildPlayoffBracket(picks).validPicks
  for (const game of playoffGames) {
    if (!validPicks[game.id]) {
      return `Choose an available team for CFP game ${game.id}.`
    }
  }

  return null
}
