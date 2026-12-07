import { bowlGames } from '../../src/data/bowlGames.js'
import { playoffGames } from '../../src/data/playoffGames.js'
import { buildPlayoffBracket, validateCompletePlayoffPicks } from '../../src/utils/playoffBracket.js'

const bowlGamesById = new Map(bowlGames.map((game) => [String(game.id), game]))
const playoffGameIds = new Set(playoffGames.map((game) => game.id))

export function validateBowlPicks(picks) {
  if (!picks || typeof picks !== 'object' || Array.isArray(picks)) {
    return 'Bowl game selections must be an object.'
  }

  for (const [gameId, teamName] of Object.entries(picks)) {
    const game = bowlGamesById.get(gameId)
    if (!game || ![game.team1, game.team2].includes(teamName)) {
      return `Invalid selection for bowl game ${gameId}.`
    }
  }

  return null
}

export function validateBowlResults(results) {
  if (!results || typeof results !== 'object' || Array.isArray(results)) {
    return 'Bowl game results must be an object.'
  }

  for (const [gameId, teamName] of Object.entries(results)) {
    const game = bowlGamesById.get(gameId)
    if (!game || ![game.team1, game.team2].includes(teamName)) {
      return `Invalid actual result for bowl game ${gameId}.`
    }
  }

  return null
}

export function validatePartialPlayoffResults(results) {
  if (!results || typeof results !== 'object' || Array.isArray(results)) {
    return 'CFP results must be an object.'
  }

  const unknownGame = Object.keys(results).find((gameId) => !playoffGameIds.has(gameId))
  if (unknownGame) return `Unknown CFP game ${unknownGame}.`

  const bracket = buildPlayoffBracket(results)
  const validResults = bracket.validPicks
  if (Object.keys(validResults).length !== Object.keys(results).length) {
    return 'CFP results include a team that is not available in its matchup.'
  }

  for (const gameId of Object.keys(results)) {
    const game = bracket.games.find((item) => item.id === gameId)
    if (!game?.teams.team1 || !game.teams.team2) {
      return `Both teams must be determined before entering the result for CFP game ${gameId}.`
    }
  }

  return null
}

export { validateCompletePlayoffPicks }
