const { Blog, User, ReadingList } = require('../models')

const serialize = (entry) => ({
  id: entry.id,
  blogId: entry.blog_id,
  userId: entry.user_id,
  read: entry.read,
  created_at: entry.created_at,
  updated_at: entry.updated_at,
})

const createReadingList = async (req, res) => {
  const { blogId, userId } = req.body || {}

  if (blogId === undefined || blogId === null) {
    return res.status(400).json({ error: ['blogId is required'] })
  }
  if (userId === undefined || userId === null) {
    return res.status(400).json({ error: ['userId is required'] })
  }

  const blog = await Blog.findByPk(blogId)
  if (!blog) {
    return res.status(404).json({ error: ['blog not found'] })
  }

  const user = await User.findByPk(userId)
  if (!user) {
    return res.status(404).json({ error: ['user not found'] })
  }

  const existing = await ReadingList.findOne({ where: { blog_id: blog.id, user_id: user.id } })
  if (existing) {
    return res.status(400).json({ error: ['blog is already in this reading list'] })
  }

  const entry = await ReadingList.create({ blog_id: blog.id, user_id: user.id, read: false })

  res.status(201).json(serialize(entry))
}

const updateReadingList = async (req, res) => {
  const { read } = req.body || {}

  const entry = await ReadingList.findByPk(req.params.id)
  if (!entry) {
    return res.status(404).json({ error: ['reading list entry not found'] })
  }
  if (entry.user_id !== req.user.id) {
    return res.status(401).json({ error: ['only the owner can modify this reading list entry'] })
  }
  if (read === undefined) {
    return res.status(400).json({ error: ['read is required'] })
  }
  if (typeof read !== 'boolean') {
    return res.status(400).json({ error: ['read must be a boolean'] })
  }

  entry.read = read
  await entry.save()

  res.status(200).json(serialize(entry))
}

module.exports = { createReadingList, updateReadingList }
