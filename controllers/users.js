const bcrypt = require('bcryptjs')
const { Op } = require('sequelize')
const { User, Blog, ReadingList } = require('../models')

const serializeUser = (user) => ({
  id: user.id,
  name: user.name,
  username: user.username,
  disabled: user.disabled,
  created_at: user.created_at,
  updated_at: user.updated_at,
})

const createUser = async (req, res) => {
  const { username, name, password } = req.body || {}

  if (typeof username !== 'string' || typeof name !== 'string' || !username.trim() || !name.trim()) {
    return res.status(400).json({ error: ['username and name are required'] })
  }
  if (password !== undefined && password !== null && typeof password !== 'string') {
    return res.status(400).json({ error: ['password must be a string'] })
  }

  const password_hash = password ? await bcrypt.hash(password, 10) : null

  const user = await User.create({ username: username.trim(), name: name.trim(), password_hash })

  const created = await User.findByPk(user.id, { include: [{ model: Blog, as: 'blogs' }] })

  res.status(201).json({ ...serializeUser(created), blogs: created.blogs || [] })
}

const listUsers = async (req, res) => {
  const users = await User.findAll({
    include: [{ model: Blog, as: 'blogs' }],
    order: [['id', 'ASC']],
  })

  res.status(200).json(users.map((user) => ({ ...serializeUser(user), blogs: user.blogs || [] })))
}

const getUser = async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [{ model: Blog, as: 'blogs' }],
  })

  if (!user) {
    return res.status(404).json({ error: ['user not found'] })
  }

  const where = { user_id: user.id }
  const { read } = req.query
  if (read !== undefined && read !== '') {
    where.read = read === 'true' || read === '1'
  }

  const entries = await ReadingList.findAll({
    where,
    include: [{ model: Blog }],
    order: [['id', 'ASC']],
  })

  const readings = entries.map((entry) => ({
    id: entry.blog.id,
    url: entry.blog.url,
    title: entry.blog.title,
    author: entry.blog.author,
    likes: entry.blog.likes,
    year: entry.blog.year === undefined ? null : entry.blog.year,
    readingList: {
      id: entry.id,
      read: entry.read,
      userId: entry.user_id,
      blogId: entry.blog_id,
    },
    readinglists: [{ id: entry.id, read: entry.read }],
  }))

  res.status(200).json({ ...serializeUser(user), blogs: user.blogs || [], readings })
}

const updateUsername = async (req, res) => {
  const { username } = req.params
  const { name, newUsername, username: bodyUsername } = req.body || {}
  const nextUsername = newUsername !== undefined ? newUsername : bodyUsername

  const user = await User.findOne({ where: { username } })
  if (!user) {
    return res.status(404).json({ error: ['user not found'] })
  }

  if (nextUsername !== undefined) {
    if (typeof nextUsername !== 'string') {
      return res.status(400).json({ error: ['username must be a string'] })
    }
    user.username = nextUsername.trim()
  }
  if (name !== undefined) {
    if (typeof name !== 'string') {
      return res.status(400).json({ error: ['name must be a string'] })
    }
    user.name = name.trim()
  }

  await user.save()

  const updated = await User.findByPk(user.id, { include: [{ model: Blog, as: 'blogs' }] })
  res.status(200).json({ ...serializeUser(updated), blogs: updated.blogs || [] })
}

module.exports = { createUser, listUsers, getUser, updateUsername }
