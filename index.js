require('dotenv').config()

const express = require('express')
const { sequelize } = require('./models')
const { up } = require('./util/migrator')
const { authenticate } = require('./middleware/auth')
const { errorHandler } = require('./middleware/errorHandler')

const blogs = require('./controllers/blogs')
const users = require('./controllers/users')
const readinglists = require('./controllers/readinglists')
const authors = require('./controllers/authors')
const auth = require('./controllers/auth')
const reset = require('./controllers/reset')

const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next)

const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  next()
})
app.use(express.json({ limit: '100kb' }))

app.get('/api/health', (req, res) => res.json({ status: 'ok' }))

app.post('/api/reset', asyncHandler(reset.reset))

app.get('/api/blogs', asyncHandler(blogs.listBlogs))
app.post('/api/blogs', authenticate, asyncHandler(blogs.createBlog))
app.put('/api/blogs/:id', asyncHandler(blogs.updateLikes))
app.delete('/api/blogs/:id', authenticate, asyncHandler(blogs.deleteBlog))

app.post('/api/users', asyncHandler(users.createUser))
app.get('/api/users', asyncHandler(users.listUsers))
app.get('/api/users/:id', asyncHandler(users.getUser))
app.put('/api/users/:username', asyncHandler(users.updateUsername))

app.get('/api/authors', asyncHandler(authors.listAuthors))

app.post('/api/readinglists', asyncHandler(readinglists.createReadingList))
app.put('/api/readinglists/:id', authenticate, asyncHandler(readinglists.updateReadingList))

app.post('/api/login', asyncHandler(auth.login))
app.delete('/api/logout', authenticate, asyncHandler(auth.logout))

app.use((req, res) => {
  res.status(404).json({ error: ['unknown endpoint'] })
})

app.use(errorHandler)

const PORT = Number(process.env.PORT || 3001)
let server = null
let shuttingDown = false

const shutdown = async (signal) => {
  if (shuttingDown) return
  shuttingDown = true
  console.log(`received ${signal}, shutting down`)

  const forceTimer = setTimeout(() => {
    console.error('forced shutdown after timeout')
    process.exit(1)
  }, 5000)
  forceTimer.unref()

  try {
    if (server) {
      await new Promise((resolve) => server.close(resolve))
    }
    await sequelize.close()
    clearTimeout(forceTimer)
    process.exit(0)
  } catch (error) {
    console.error('error during shutdown:', error.message)
    process.exit(1)
  }
}

const start = async () => {
  await up()
  await sequelize.authenticate()
  server = app.listen(PORT, () => {
    console.log(`listening on http://localhost:${PORT}`)
  })
  return server
}

if (require.main === module) {
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('SIGTERM', () => shutdown('SIGTERM'))

  start().catch((error) => {
    console.error(error.message || error)
    process.exit(1)
  })
}

module.exports = { app, start, shutdown }
