import { Router } from 'express'
import { Buffer } from 'node:buffer'
import { timingSafeEqual } from 'node:crypto'
import process from 'node:process'
import mongoose from 'mongoose'
import CompetitionResults from '../models/CompetitionResults.js'
import Entry from '../models/Entry.js'
import { validateBowlPicks, validateBowlResults, validateCompletePlayoffPicks, validatePartialPlayoffResults } from '../utils/pickValidation.js'

const router = Router()

function passwordMatches(candidate) {
  const configuredPassword = process.env.ADMIN_PASSWORD
  if (typeof configuredPassword !== 'string' || configuredPassword.length === 0 || typeof candidate !== 'string') return false

  const candidateBuffer = Buffer.from(candidate)
  const configuredBuffer = Buffer.from(configuredPassword)
  return candidateBuffer.length === configuredBuffer.length && timingSafeEqual(candidateBuffer, configuredBuffer)
}

function normalizePicks(picks) {
  if (picks instanceof Map) return Object.fromEntries(picks)
  return picks && typeof picks === 'object' && !Array.isArray(picks) ? picks : {}
}

router.post('/login', (req, res) => {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin access is not configured. Set ADMIN_PASSWORD in server/.env.' })
  }
  if (!passwordMatches(req.body?.password)) {
    return res.status(401).json({ error: 'Incorrect administrator password.' })
  }
  return res.json({ authenticated: true })
})

router.use((req, res, next) => {
  if (!process.env.ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Admin access is not configured. Set ADMIN_PASSWORD in server/.env.' })
  }
  if (!passwordMatches(req.get('x-admin-password'))) {
    return res.status(401).json({ error: 'Administrator access is required.' })
  }
  return next()
})

router.get('/entries', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const entries = await Entry.find({ submissionStatus: 'submitted' })
      .select('entryName bowlPicks playoffPicks submittedAt')
      .sort({ submittedAt: -1, _id: -1 })

    return res.json({ entries: entries.map((entry) => ({
      id: entry.id,
      entryName: entry.entryName,
      bowlPicks: normalizePicks(entry.bowlPicks),
      playoffPicks: normalizePicks(entry.playoffPicks),
      submittedAt: entry.submittedAt,
    })) })
  } catch (error) {
    return next(error)
  }
})

router.put('/entries/:entryId', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const { bowlPicks, playoffPicks } = req.body ?? {}
    const bowlError = validateBowlPicks(bowlPicks)
    if (bowlError) return res.status(400).json({ error: bowlError })
    const playoffError = validateCompletePlayoffPicks(playoffPicks)
    if (playoffError) return res.status(400).json({ error: playoffError })

    const entry = await Entry.findById(req.params.entryId)
    if (!entry) return res.status(404).json({ error: 'Submitted entry was not found.' })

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

router.get('/results', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const results = await CompetitionResults.findById('current')
    return res.json({
      results: {
        bowlResults: results ? normalizePicks(results.bowlResults) : {},
        playoffResults: results ? normalizePicks(results.playoffResults) : {},
        updatedAt: results?.updatedAt ?? null,
      },
    })
  } catch (error) {
    return next(error)
  }
})

router.put('/results', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({ error: 'Database is not connected. Please try again shortly.' })
    }

    const { bowlResults, playoffResults } = req.body ?? {}
    const bowlError = validateBowlResults(bowlResults)
    if (bowlError) return res.status(400).json({ error: bowlError })
    const playoffError = validatePartialPlayoffResults(playoffResults)
    if (playoffError) return res.status(400).json({ error: playoffError })

    const results = await CompetitionResults.findOneAndUpdate(
      { _id: 'current' },
      { $set: { bowlResults, playoffResults } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    )

    return res.json({
      message: 'Actual results saved successfully.',
      results: {
        bowlResults: normalizePicks(results.bowlResults),
        playoffResults: normalizePicks(results.playoffResults),
        updatedAt: results.updatedAt,
      },
    })
  } catch (error) {
    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({ error: 'Actual results are invalid.' })
    }
    return next(error)
  }
})

export default router
