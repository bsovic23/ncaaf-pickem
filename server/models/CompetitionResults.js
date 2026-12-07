import mongoose from 'mongoose'

const competitionResultsSchema = new mongoose.Schema({
  _id: {
    type: String,
    default: 'current',
  },
  bowlResults: {
    type: Map,
    of: String,
    default: () => new Map(),
  },
  playoffResults: {
    type: Map,
    of: String,
    default: () => new Map(),
  },
}, {
  timestamps: true,
  collection: 'competitionresults',
})

const CompetitionResults = mongoose.models.CompetitionResults
  || mongoose.model('CompetitionResults', competitionResultsSchema)

export default CompetitionResults
