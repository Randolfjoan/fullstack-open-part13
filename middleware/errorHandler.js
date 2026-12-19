const {
  ValidationError,
  UniqueConstraintError,
  ForeignKeyConstraintError,
  DatabaseError,
} = require('sequelize')

const errorHandler = (error, req, res, next) => {
  if (error && (error.type === 'entity.parse.failed' || (error instanceof SyntaxError && error.status === 400 && 'body' in error))) {
    return res.status(400).json({ error: ['malformed JSON payload'] })
  }
  if (error && (error.type === 'entity.too.large' || error.status === 413)) {
    return res.status(413).json({ error: ['request payload too large'] })
  }
  if (error instanceof UniqueConstraintError) {
    const messages = error.errors && error.errors.length
      ? error.errors.map((e) => e.message)
      : ['unique constraint violation']
    return res.status(400).json({ error: messages })
  }
  if (error instanceof ValidationError) {
    const messages = error.errors && error.errors.length
      ? error.errors.map((e) => e.message)
      : ['validation error']
    return res.status(400).json({ error: messages })
  }
  if (error instanceof ForeignKeyConstraintError) {
    return res.status(404).json({ error: ['referenced resource not found'] })
  }
  if (error instanceof DatabaseError) {
    if (error.parent && error.parent.code === '22P02') {
      return res.status(400).json({ error: ['invalid id format'] })
    }
    console.error('DatabaseError:', error.message)
    return res.status(500).json({ error: ['internal server error'] })
  }
  if (error && error.name === 'TokenExpiredError') {
    return res.status(401).json({ error: ['token expired'] })
  }
  if (error && error.name === 'JsonWebTokenError') {
    return res.status(401).json({ error: ['token invalid'] })
  }
  if (error && typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: [error.message || 'request error'] })
  }

  console.error('Unhandled error:', error && error.message ? error.message : 'unknown error')
  return res.status(500).json({ error: ['internal server error'] })
}

module.exports = { errorHandler }
