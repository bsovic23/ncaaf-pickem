import { Router } from 'express'
import { Buffer } from 'node:buffer'
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'
import mongoose from 'mongoose'
import { bowlGames } from '../../src/data/bowlGames.js'
import { validateCompletePlayoffPicks } from '../../src/utils/playoffBracket.js'
import Entry from '../models/Entry.js'

const router = Router()
const scrypt = promisify(scryptCallback)
const gamesById = new Map(bowlGames.map((game) => [String(game.id), game]))

async function hashEntryNumber(entryNumber) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scrypt(entryNumber, salt, 64)
  return `${salt}:${hash.toString('hex')}`
}

async function verifyEntryNumber(entryNumber, storedHash) {
  if (typeof storedHash !== 'string') return false
  const [salt, hashHex] = storedHash.split(':')
  if (!salt || !hashHex || hashHex.length % 2 !== 0 || !/^[\da-f]+$/i.test(hashHex)) return false

  const expectedHash = Buffer.from(hashHex, 'hex')
  const actualHash = await scrypt(entryNumber, salt, expectedHash.length)
  return expectedHash.length === actualHash.length && timingSafeEqual(expectedHash, actualHash)
}

function normalizePicks(value) {
  if (value instanceof Map) return Object.fromEntries(value)
  return value && typeof value === 'object' && !Array.isArray(value) ? value : {}
}

function getBowlPicks(entry) {
  const currentPicks = normalizePicks(entry.bowlPicks)
  return Object.keys(currentPicks).length ? currentPicks : normalizePicks(entry.picks)
}

function validateBowlPicks(picks) {
  if (!picks || typeof picks !== 'object' || Array.isArray(picks)) {
    return 'Bowl game selections must be an object.'
  }

  for (const [gameId, teamName] of Object.entries(picks)) {
    const game = gamesById.get(gameId)
    if (!game || ![game.team1, game.team2].includes(teamName)) {
      return `Invalid selection for bowl game ${gameId}.`
    }
  }

  return null
}

router.post('/lookup', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const { entryName, entryNumber } = req.body ?? {}
    if (typeof entryName !== 'string' || !entryName.trim() || typeof entryNumber !== 'string' || !/^\d+$/.test(entryNumber)) {
      return res.status(400).json({ error: 'Enter a valid Entry Name and numeric Entry Number.' })
    }

    const candidates = await Entry.find({ entryName: entryName.trim(), submissionStatus: 'submitted' })
      .select('+entryNumberHash +picks entryName bowlPicks playoffPicks submittedAt lastUpdatedAt submissionStatus')

    for (const entry of candidates) {
      if (await verifyEntryNumber(entryNumber, entry.entryNumberHash)) {
        return res.json({
          entry: {
            id: entry.id,
            entryName: entry.entryName,
            bowlPicks: getBowlPicks(entry),
            playoffPicks: normalizePicks(entry.playoffPicks),
            submittedAt: entry.submittedAt,
            lastUpdatedAt: entry.lastUpdatedAt,
          },
        })
      }
    }

    return res.status(401).json({ error: 'Entry Name or Entry Number is incorrect.' })
  } catch (error) {
    return next(error)
  }
})

router.put('/:entryId', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const { entryName, entryNumber, bowlPicks, playoffPicks } = req.body ?? {}
    if (typeof entryName !== 'string' || typeof entryNumber !== 'string' || !/^\d+$/.test(entryNumber)) {
      return res.status(400).json({ error: 'Entry credentials are invalid.' })
    }

    const entry = await Entry.findById(req.params.entryId).select('+entryNumberHash +picks')
    if (!entry || entry.entryName !== entryName || !(await verifyEntryNumber(entryNumber, entry.entryNumberHash))) {
      return res.status(401).json({ error: 'Entry Name or Entry Number is incorrect.' })
    }

    const bowlError = validateBowlPicks(bowlPicks)
    if (bowlError) return res.status(400).json({ error: bowlError })
    const playoffError = validateCompletePlayoffPicks(playoffPicks)
    if (playoffError) return res.status(400).json({ error: playoffError })

    entry.bowlPicks = bowlPicks
    entry.playoffPicks = playoffPicks
    entry.picks = undefined
    await entry.save()

    return res.json({
      message: 'Entry updated successfully.',
      entry: { id: entry.id, entryName: entry.entryName, lastUpdatedAt: entry.lastUpdatedAt },
    })
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ error: 'Entry information is invalid.' })
    }
    return next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Check the backend MongoDB configuration.' })
    }

    const { entryName, entryNumber, playoffPicks } = req.body ?? {}
    // Accept the original bowl-picks field during the frontend transition.
    const bowlPicks = req.body?.bowlPicks ?? req.body?.picks

    if (typeof entryName !== 'string' || !entryName.trim()) {
      return res.status(400).json({ error: 'Entry Name is required.' })
    }
    if (entryName.trim().length > 100) {
      return res.status(400).json({ error: 'Entry Name must be 100 characters or fewer.' })
    }
    if (typeof entryNumber !== 'string' || !/^\d+$/.test(entryNumber)) {
      return res.status(400).json({ error: 'Entry Number must contain digits only.' })
    }
    if (!bowlPicks || typeof bowlPicks !== 'object' || Array.isArray(bowlPicks)) {
      return res.status(400).json({ error: 'Bowl game selections must be an object.' })
    }

    const bowlError = validateBowlPicks(bowlPicks)
    if (bowlError) return res.status(400).json({ error: bowlError })

    const playoffError = validateCompletePlayoffPicks(playoffPicks)
    if (playoffError) return res.status(400).json({ error: playoffError })

    const entry = await Entry.create({
      entryName: entryName.trim(),
      entryNumberHash: await hashEntryNumber(entryNumber),
      bowlPicks,
      playoffPicks,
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
