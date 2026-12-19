#!/usr/bin/env node
/**
 * Executes one SQL statement against the application database and prints the
 * result as JSON. Used by the local checks to inspect the schema (exercise 13.2,
 * 13.17) and to simulate "disable a user in the database" (exercise 13.24 says
 * disabling a user straight from the database is enough).
 *
 * Usage: node scripts/exec-sql.js "SELECT ..."
 */
require('dotenv').config()
const { sequelize } = require('../models')

const sql = process.argv[2]

if (!sql) {
  console.error('usage: node scripts/exec-sql.js "SQL"')
  process.exit(1)
}

sequelize
  .query(sql, { type: sequelize.constructor.QueryTypes.SELECT })
  .then((rows) => {
    console.log(JSON.stringify(rows))
    return sequelize.close()
  })
  .catch((error) => {
    console.error(error.message)
    return sequelize.close().then(() => process.exit(1))
  })
