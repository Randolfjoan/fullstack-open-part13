const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')
const crypto = require('crypto')
const { User, Session } = require('../models')
const { SECRET } = require('../middleware/auth')

const login = async (req, res) => {
  const { username, password } = req.body || {}

  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    return res.status(400).json({ error: ['username and password are required'] })
  }

  const user = await User.findOne({ where: { username: username.trim() } })
  if (!user) {
    return res.status(401).json({ error: ['invalid credentials'] })
  }
  if (user.disabled) {
    return res.status(401).json({ error: ['user disabled'] })
  }

  const hash = user.password_hash
  if (hash) {
    const matches = await bcrypt.compare(password, hash)
    if (!matches) {
      return res.status(401).json({ error: ['invalid credentials'] })
    }
  }

  const token = jwt.sign(
    { id: user.id, username: user.username, name: user.name, jti: crypto.randomUUID() },
    SECRET,
    { expiresIn: '24h' }
  )

  await Session.create({ token, user_id: user.id })

  res.status(200).json({ token, username: user.username, name: user.name })
}

const logout = async (req, res) => {
  await Session.destroy({ where: { user_id: req.user.id } })
  res.status(204).end()
}

module.exports = { login, logout }
