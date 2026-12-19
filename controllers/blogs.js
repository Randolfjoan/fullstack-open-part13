const { Op } = require('sequelize')
const { Blog } = require('../models')

const serialize = (blog) => ({
  id: blog.id,
  author: blog.author,
  url: blog.url,
  title: blog.title,
  likes: blog.likes,
  year: blog.year === undefined ? null : blog.year,
  created_at: blog.created_at,
  updated_at: blog.updated_at,
  user: blog.user
    ? { id: blog.user.id, username: blog.user.username, name: blog.user.name }
    : null,
})

const listBlogs = async (req, res) => {
  const { search } = req.query
  const where = {}

  if (typeof search === 'string' && search.trim().length > 0) {
    const term = search.trim()
    where[Op.or] = [
      { title: { [Op.iLike]: `%${term}%` } },
      { author: { [Op.iLike]: `%${term}%` } },
    ]
  }

  const blogs = await Blog.findAll({
    where,
    include: { model: require('../models').User, as: 'user' },
    order: [['likes', 'DESC']],
  })

  res.status(200).json(blogs.map(serialize))
}

const createBlog = async (req, res) => {
  const { title, author, url, year } = req.body || {}

  const blog = await Blog.create({
    title,
    author,
    url,
    year: year === undefined || year === null || year === '' ? null : year,
    likes: 0,
    user_id: req.user.id,
  })

  const created = await Blog.findByPk(blog.id, {
    include: { model: require('../models').User, as: 'user' },
  })

  res.status(201).json(serialize(created))
}

const updateLikes = async (req, res) => {
  const { likes } = req.body || {}
  const blog = await Blog.findByPk(req.params.id)

  if (!blog) {
    return res.status(404).json({ error: ['blog not found'] })
  }
  const parsedLikes = typeof likes === 'number' || (typeof likes === 'string' && likes.trim() !== '')
    ? Number(likes)
    : Number.NaN
  if (!Number.isInteger(parsedLikes) || parsedLikes < 0) {
    return res.status(400).json({ error: ['likes must be a non-negative integer'] })
  }

  blog.likes = parsedLikes
  await blog.save()

  const updated = await Blog.findByPk(blog.id, {
    include: { model: require('../models').User, as: 'user' },
  })

  res.status(200).json(serialize(updated))
}

const deleteBlog = async (req, res) => {
  const blog = await Blog.findByPk(req.params.id)

  if (!blog) {
    return res.status(404).json({ error: ['blog not found'] })
  }
  if (blog.user_id !== req.user.id) {
    return res.status(401).json({ error: ['only the owner can delete this blog'] })
  }

  await blog.destroy()
  res.status(204).end()
}

module.exports = { listBlogs, createBlog, updateLikes, deleteBlog }
