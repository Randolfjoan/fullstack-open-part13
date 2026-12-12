require('dotenv').config()

const { sequelize, Blog } = require('./models')

const main = async () => {
  console.log('Executing (default): SELECT * FROM blogs')
  const blogs = await Blog.findAll({ order: [['id', 'ASC']] })
  blogs.forEach((blog) => {
    console.log(`${blog.author}: '${blog.title}', ${blog.likes} likes`)
  })
  await sequelize.close()
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
