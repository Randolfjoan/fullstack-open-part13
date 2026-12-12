require('dotenv').config()

const { up, down } = require('./migrator')
const { sequelize } = require('../models')

const direction = process.argv[2] === 'down' ? down : up

direction()
  .then(() => sequelize.close())
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
