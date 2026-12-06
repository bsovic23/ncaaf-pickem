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
  // Keys are the existing bowl game IDs; values are the selected team names.
  picks: {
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
