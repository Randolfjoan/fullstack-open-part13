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
app.use(express.json())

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

app.use(errorHandler)

const PORT = Number(process.env.PORT || 3001)

const start = async () => {
  await up()
  await sequelize.authenticate()
  app.listen(PORT, () => {
    console.log(`listening on http://localhost:${PORT}`)
  })
}

if (require.main === module) {
  start().catch((error) => {
    console.error(error)
    process.exit(1)
  })
}

module.exports = { app, start }
