import dns from 'dns'
import mongoose from 'mongoose'
import config from '../config/config.js'
import PortfolioContent from './models/portfolio-content.model.js'
import Project from './models/project.model.js'
import Qualification from './models/qualification.model.js'
import portfolioSeed from './data/portfolio.seed.js'

// Some local Node versions (v24.14+ and newer) can't resolve MongoDB Atlas'
// SRV records with the system DNS, so locally we ask Google DNS. Hosting
// platforms like Vercel resolve them fine and are left alone.
if (!process.env.VERCEL) {
  dns.setServers(['8.8.8.8'])
}

mongoose.Promise = global.Promise

// The connection (and seeding) is shared: a long-running server connects
// once at start, and a serverless function reuses it between requests
// instead of reconnecting every time.
let ready = null

export function connectDatabase() {
  if (!ready) {
    ready = (async () => {
      await mongoose.connect(config.mongoUri, { dbName: config.mongoDbName })
      console.log(`Connected to the ${config.mongoDbName} database.`)
      await seedContent()
      console.log('Portfolio content is ready.')
    })().catch((error) => {
      ready = null // let the next request try again
      throw error
    })
  }
  return ready
}

// Fills an empty database with the initial portfolio content. Data that is
// already saved is never overwritten.
async function seedContent() {
  const { projects, qualifications, ...pageContent } = portfolioSeed
  const existing = await PortfolioContent.findOne({ key: 'main' }).lean()

  // Projects and qualifications live in their own collections. Older
  // databases kept them inside the portfolio document, so move them over.
  const savedProjects = existing?.content?.projects || projects
  const savedQualifications = existing?.content?.qualifications || qualifications
  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(savedProjects.map((item, order) => ({ ...item, order })))
  }
  if ((await Qualification.countDocuments()) === 0) {
    await Qualification.insertMany(savedQualifications.map((item, order) => ({ ...item, order })))
  }

  if (!existing) {
    await PortfolioContent.create({ key: 'main', content: pageContent })
    return
  }

  // Add fields that newer versions of the site expect but an older saved
  // document doesn't have yet. Saved values are never replaced.
  const { projects: _p, qualifications: _q, ...savedContent } = existing.content || {}
  const filled = fillMissing(savedContent, pageContent)
  if (filled.changed || existing.content?.projects || existing.content?.qualifications) {
    await PortfolioContent.updateOne({ key: 'main' }, { $set: { content: filled.value } })
  }
}

// Returns `saved` with every key from `defaults` that `saved` is missing.
function fillMissing(saved, defaults) {
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
  if (saved === undefined) return { value: defaults, changed: true }
  if (!isObject(saved) || !isObject(defaults)) return { value: saved, changed: false }
  let changed = false
  const value = { ...saved }
  for (const key of Object.keys(defaults)) {
    const result = fillMissing(saved[key], defaults[key])
    value[key] = result.value
    changed = changed || result.changed
  }
  return { value, changed }
}
