const { DataTypes } = require('sequelize')
const { sequelize } = require('../util/db')

const Blog = sequelize.define(
  'blog',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    author: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
    url: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
    title: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
    likes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, validate: { isInt: true, min: 0 } },
    year: {
      type: DataTypes.INTEGER,
      allowNull: true,
      validate: {
        isInt: true,
        min: 1991,
        maxCurrentYear(value) {
          if (value !== null && value !== undefined && Number(value) > new Date().getFullYear()) {
            throw new Error('Validation max on year failed')
          }
        },
      },
    },
  },
  { tableName: 'blogs', timestamps: true, underscored: true }
)

const User = sequelize.define(
  'user',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    name: { type: DataTypes.STRING, allowNull: false, validate: { notEmpty: true } },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true, notEmpty: true },
    },
    password_hash: { type: DataTypes.STRING, allowNull: true },
    disabled: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'users', timestamps: true, underscored: true }
)

const ReadingList = sequelize.define(
  'readingList',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    blog_id: { type: DataTypes.INTEGER, allowNull: false },
    read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  },
  { tableName: 'reading_lists', timestamps: true, underscored: true }
)

const Session = sequelize.define(
  'session',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    token: { type: DataTypes.TEXT, allowNull: false, unique: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
  },
  { tableName: 'sessions', timestamps: true, underscored: true }
)

Blog.belongsTo(User, { as: 'user', foreignKey: 'user_id' })
User.hasMany(Blog, { as: 'blogs', foreignKey: 'user_id' })
Blog.hasMany(ReadingList, { as: 'readingLists', foreignKey: 'blog_id' })
ReadingList.belongsTo(Blog, { foreignKey: 'blog_id' })
User.hasMany(ReadingList, { as: 'readingLists', foreignKey: 'user_id' })
ReadingList.belongsTo(User, { foreignKey: 'user_id' })
User.hasMany(Session, { as: 'sessions', foreignKey: 'user_id' })
Session.belongsTo(User, { foreignKey: 'user_id' })

module.exports = { sequelize, Blog, User, ReadingList, Session }
