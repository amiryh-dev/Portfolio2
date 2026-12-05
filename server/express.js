import express from 'express'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import compress from 'compression'
import cors from 'cors'
import helmet from 'helmet'
import { existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import userRoutes from './routes/user.routes.js'
import authRoutes from './routes/auth.routes.js'
import contactRoutes from './routes/contact.routes.js'
import projectRoutes from './routes/project.routes.js'
import qualificationRoutes from './routes/qualification.routes.js'
import portfolioRoutes from './routes/portfolio.routes.js'

const app = express()

// Middleware must come BEFORE the routes, so that cors, helmet,
// cookies, etc. apply to every API request.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(compress())
app.use(helmet())
app.use(cors())

// API health check (the site itself is served at "/").
app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to My Portfolio application.' })
})

// Routes
app.use('/', userRoutes)
app.use('/', authRoutes)
app.use('/', contactRoutes)
app.use('/', projectRoutes)
app.use('/', qualificationRoutes)
app.use('/', portfolioRoutes)

// Production: the same server also serves the built React app (client/dist),
// so the site and its API share one URL. Run `npm run build` first.
const clientDist = join(dirname(fileURLToPath(import.meta.url)), '../client/dist')
if (existsSync(join(clientDist, 'index.html'))) {
  // Hashed bundles never change, so browsers may cache them for a year.
  app.use('/assets', express.static(join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }))
  app.use(express.static(clientDist, { index: false, maxAge: '7d' }))
  // Any other page address (e.g. /projects/editools) gets the React app.
  app.use((req, res, next) => {
    const isApi = req.path.startsWith('/api') || req.path.startsWith('/auth')
    if (req.method !== 'GET' || isApi) return next()
    res.set('Cache-Control', 'no-cache')
    res.sendFile(join(clientDist, 'index.html'))
  })
}

// Error handler (e.g. missing or invalid JWT token)
app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    res.status(401).json({ "error": err.name + ": " + err.message })
  } else if (err) {
    res.status(400).json({ "error": err.name + ": " + err.message })
    console.log(err)
  }
})

export default app
