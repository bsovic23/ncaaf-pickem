import dotenv from 'dotenv'
import express from 'express'
import mongoose from 'mongoose'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import entriesRouter from './routes/entries.js'
import adminRouter from './routes/admin.js'
import standingsRouter from './routes/standings.js'

dotenv.config({ path: fileURLToPath(new URL('./.env', import.meta.url)) })

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_req, res) => {
  const databaseConnected = mongoose.connection.readyState === 1
  res.status(200).json({
    status: 'ok',
    database: databaseConnected ? 'connected' : 'disconnected',
    databaseName: databaseConnected ? mongoose.connection.name : 'ncaapickem',
  })
})

app.use('/api/entries', entriesRouter)
app.use('/api/admin', adminRouter)
app.use('/api/standings', standingsRouter)

app.use((error, _req, res, next) => {
  void next
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' })
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Request body is too large.' })
  }
  console.error('API request failed.')
  return res.status(500).json({ error: 'An unexpected server error occurred.' })
})

app.listen(port, () => {
  console.log(`NCAA Pickem API listening on port ${port}.`)
  if (!process.env.MONGODB_URI) {
    console.warn('MONGODB_URI is blank. Health check is available; entry submissions require a database connection.')
    return
  }

  mongoose.connect(process.env.MONGODB_URI, { dbName: 'ncaapickem' })
    .then(() => console.log('Connected to MongoDB Atlas.'))
    .catch(() => console.error('MongoDB connection failed. Check MONGODB_URI and Atlas network access settings.'))
})
