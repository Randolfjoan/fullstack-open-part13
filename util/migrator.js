const { Umzug, SequelizeStorage } = require('umzug')
const { sequelize } = require('./db')

const umzug = new Umzug({
  migrations: {
    glob: 'migrations/*.js',
    resolve: ({ name, path, context }) => {
      const migration = require(path)
      return {
        name,
        up: () => migration.up(context),
        down: () => migration.down(context),
      }
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize }),
})

const up = () => umzug.up()
const down = () => umzug.down()

module.exports = { up, down, umzug }
