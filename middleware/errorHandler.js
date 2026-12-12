const { ValidationError, UniqueConstraintError, ForeignKeyConstraintError } = require('sequelize')

const errorHandler = (error, req, res, next) => {
  if (error instanceof ValidationError) {
    return res.status(400).json({ error: error.errors.map((e) => e.message) })
  }
  if (error instanceof UniqueConstraintError) {
    return res.status(400).json({ error: error.errors.map((e) => e.message) })
  }
  if (error instanceof ForeignKeyConstraintError) {
    return res.status(404).json({ error: [error.message] })
  }
  if (error && error.status) {
    return res.status(error.status).json({ error: [error.message] })
  }
  console.error(error)
  res.status(500).json({ error: ['internal server error'] })
}

module.exports = { errorHandler }
