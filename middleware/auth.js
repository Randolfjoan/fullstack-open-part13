const jwt = require('jsonwebtoken')
const { Session, User } = require('../models')

const SECRET = process.env.SECRET || 'test_secret'

const authenticate = async (req, res, next) => {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: ['token missing'] })
  }

  let payload
  try {
    payload = jwt.verify(token, SECRET)
  } catch (error) {
    return res.status(401).json({ error: ['token invalid'] })
  }

  const session = await Session.findOne({ where: { token } })
  if (!session) {
    return res.status(401).json({ error: ['session expired'] })
  }

  const user = await User.findOne({ where: { id: payload.id } })
  if (!user || user.disabled) {
    return res.status(401).json({ error: ['user disabled or missing'] })
  }

  req.user = user
  req.session = session
  req.token = token
  next()
}

module.exports = { authenticate, SECRET }
