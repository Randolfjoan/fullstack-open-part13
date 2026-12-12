const { fn, col, literal } = require('sequelize')
const { Blog } = require('../models')

const listAuthors = async (req, res) => {
  const rows = await Blog.findAll({
    attributes: [
      'author',
      [fn('COUNT', col('id')), 'blogs'],
      [fn('SUM', col('likes')), 'likes'],
    ],
    group: ['author'],
    order: [[literal('SUM("likes")'), 'DESC']],
  })

  const authors = rows.map((row) => ({
    author: row.author,
    blogs: Number(row.get('blogs')),
    articles: Number(row.get('blogs')),
    likes: Number(row.get('likes')),
  }))

  res.status(200).json(authors)
}

module.exports = { listAuthors }
