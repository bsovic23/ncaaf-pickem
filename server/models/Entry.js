import mongoose from 'mongoose'

const entrySchema = new mongoose.Schema({
  entryName: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  entryNumberHash: {
    type: String,
    required: true,
    select: false,
  },
  // Bowl game IDs map to the selected team names.
  bowlPicks: {
    type: Map,
    of: String,
    required: true,
    default: () => new Map(),
  },
  // Allows older documents to remain readable; new submissions use bowlPicks.
  picks: {
    type: Map,
    of: String,
    select: false,
  },
  // CFP game IDs (R1-R4, Q1-Q4, S1-S2, C) map to predicted winners.
  playoffPicks: {
    type: Map,
    of: String,
    required: true,
    default: () => new Map(),
  },
  submissionStatus: {
    type: String,
    enum: ['submitted'],
    default: 'submitted',
    required: true,
  },
}, {
  timestamps: { createdAt: 'submittedAt', updatedAt: 'lastUpdatedAt' },
  collection: 'entries',
})

const Entry = mongoose.models.Entry || mongoose.model('Entry', entrySchema)

export default Entry
