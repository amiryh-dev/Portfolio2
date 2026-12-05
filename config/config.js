
import dotenv from 'dotenv'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

dotenv.config({ path: resolve(dirname(fileURLToPath(import.meta.url)), '../.env') })

// The .env file is loaded from the project root, regardless of the launch directory.
const config = {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    jwtSecret: process.env.JWT_SECRET || "YOUR_secret_key",
    mongoDbName: 'portfolio-college',
    mongoUri: process.env.MONGODB_URI ||
        process.env.MONGO_HOST ||
        'mongodb://' + (process.env.IP || 'localhost') + ':' +
        (process.env.MONGO_PORT || '27017') +
        '/portfolio-college'
}
// Tokens signed with the default secret could be forged, so production needs its own.
if (config.env === 'production' && !process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in production.')
}
export default config
