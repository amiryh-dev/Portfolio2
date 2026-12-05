// Local / long-running server: `npm start` or `npm run dev`.
// On Vercel the same app runs as a serverless function (see api/index.js).
import config from './config/config.js'
import app from './server/express.js'
import { connectDatabase } from './server/db.js'

async function startServer() {
  await connectDatabase()
  app.listen(config.port, () => {
    console.info('Server started on port %s.', config.port)
  })
}

startServer().catch((error) => {
  console.error('Could not start the server:', error.message)
  process.exitCode = 1
})
