// Vercel serverless function: every /api/* and /auth/* request is routed here
// (see vercel.json) and handled by the same Express app used locally.
import app from '../server/express.js'
import { connectDatabase } from '../server/db.js'

export default async function handler(req, res) {
  try {
    // Connects on the first request; later requests reuse the connection.
    await connectDatabase()
  } catch (error) {
    console.error('Database connection failed:', error.message)
    res.statusCode = 503
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify({ error: 'The database is not available. Please try again shortly.' }))
    return
  }
  return app(req, res)
}
