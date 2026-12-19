const jwt = require('jsonwebtoken')
const { Session, User } = require('../models')

const SECRET = process.env.SECRET || (process.env.NODE_ENV === 'production' ? null : 'test_secret')
if (!SECRET) {
  throw new Error('SECRET environment variable is required in production')
}

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || ''
  const match = header.match(/^Bearer\s+(.+)$/i)
  const token = match ? match[1].trim() : null

  if (!token) {
    return res.status(401).json({ error: ['token missing'] })
  }

  let payload
  try {
    payload = jwt.verify(token, SECRET)
  } catch (error) {
    if (error && error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: ['token expired'] })
    }
    return res.status(401).json({ error: ['token invalid'] })
  }

  if (!payload || !payload.id) {
    return res.status(401).json({ error: ['token invalid'] })
  }

  const session = await Session.findOne({ where: { token, user_id: payload.id } })
  if (!session) {
    return res.status(401).json({ error: ['session expired'] })
  }

  const user = await User.findByPk(payload.id)
  if (!user || user.disabled) {
    return res.status(401).json({ error: ['user disabled or missing'] })
  }

  req.user = user
  req.session = session
  req.token = token
  next()
}

module.exports = { authenticate, SECRET }
