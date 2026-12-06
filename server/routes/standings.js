import { Router } from 'express'
import mongoose from 'mongoose'
import { PICKS_REVEAL_AT, PICKS_REVEAL_LABEL } from '../config/competition.js'
import Entry from '../models/Entry.js'

const router = Router()

function toPlainPicks(picks) {
  if (picks instanceof Map) return Object.fromEntries(picks)
  return picks && typeof picks === 'object' && !Array.isArray(picks) ? picks : {}
}

router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const picksRevealed = Date.now() >= PICKS_REVEAL_AT.getTime()
    const entries = await Entry.find({ submissionStatus: 'submitted' })
      .select('entryName playoffPicks submittedAt')
      .sort({ submittedAt: 1, _id: 1 })

    const rows = entries.map((entry, index) => {
      const row = {
        id: entry.id,
        place: index + 1,
        entryName: entry.entryName,
        totalPoints: '-',
        gamesCorrect: '-',
      }

      if (picksRevealed) {
        const picks = toPlainPicks(entry.playoffPicks)
        row.picks = {
          champ: picks.C ?? null,
          semi1: picks.Q1 ?? null,
          semi2: picks.Q2 ?? null,
          semi3: picks.Q3 ?? null,
          semi4: picks.Q4 ?? null,
        }
      }

      return row
    })

    return res.json({
      entries: rows,
      picksRevealed,
      revealDate: PICKS_REVEAL_LABEL,
    })
  } catch (error) {
    return next(error)
  }
})

export default router
