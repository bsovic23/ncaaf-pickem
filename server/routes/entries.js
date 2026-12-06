import { Router } from 'express'
import { randomBytes, scrypt as scryptCallback } from 'node:crypto'
import { promisify } from 'node:util'
import mongoose from 'mongoose'
import { bowlGames } from '../../src/data/bowlGames.js'
import Entry from '../models/Entry.js'

const router = Router()
const scrypt = promisify(scryptCallback)
const gamesById = new Map(bowlGames.map((game) => [String(game.id), game]))

async function hashEntryNumber(entryNumber) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(entryNumber, salt, 64)
  return `${salt}:${hash.toString('hex')}`
}

router.post('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Check the backend MongoDB configuration.' })
    }

    const { entryName, entryNumber, picks } = req.body ?? {}

    if (typeof entryName !== 'string' || !entryName.trim()) {
      return res.status(400).json({ error: 'Entry Name is required.' })
    }
    if (entryName.trim().length > 100) {
      return res.status(400).json({ error: 'Entry Name must be 100 characters or fewer.' })
    }
    if (typeof entryNumber !== 'string' || !/^\d+$/.test(entryNumber)) {
      return res.status(400).json({ error: 'Entry Number must contain digits only.' })
    }
    if (!picks || typeof picks !== 'object' || Array.isArray(picks)) {
      return res.status(400).json({ error: 'Bowl game selections must be an object.' })
    }

    for (const [gameId, teamName] of Object.entries(picks)) {
      const game = gamesById.get(gameId)
      if (!game || ![game.team1, game.team2].includes(teamName)) {
        return res.status(400).json({ error: `Invalid selection for bowl game ${gameId}.` })
      }
    }

    const entry = await Entry.create({
      entryName: entryName.trim(),
      entryNumberHash: await hashEntryNumber(entryNumber),
      picks,
      submissionStatus: 'submitted',
    })

    return res.status(201).json({
      message: 'Entry submitted successfully.',
      entry: {
        id: entry.id,
        entryName: entry.entryName,
        submittedAt: entry.submittedAt,
        lastUpdatedAt: entry.lastUpdatedAt,
        submissionStatus: entry.submissionStatus,
      },
    })
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ error: 'Entry information is invalid.' })
    }
    return next(error)
  }
})

export default router
