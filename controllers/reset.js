const { sequelize } = require('../models')

const reset = async (req, res) => {
  await sequelize.query('TRUNCATE TABLE reading_lists, sessions, blogs, users RESTART IDENTITY CASCADE')
  res.status(200).json({ reset: true })
}

module.exports = { reset }
