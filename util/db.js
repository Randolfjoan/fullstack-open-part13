const { Sequelize } = require('sequelize')

const url = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL

if (!url) {
  throw new Error('DATABASE_URL (or TEST_DATABASE_URL) is required')
}

const sequelize = new Sequelize(url, {
  logging: false,
  dialectOptions: {
    ssl: url.includes('sslmode=disable') ? false : undefined,
  },
})

module.exports = { sequelize }
