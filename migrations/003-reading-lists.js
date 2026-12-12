const { DataTypes } = require('sequelize')

module.exports = {
  async up(queryInterface) {
    await queryInterface.createTable('reading_lists', {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      blog_id: { type: DataTypes.INTEGER, allowNull: false },
      read: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
      created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
      updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    })

    await queryInterface.addIndex('reading_lists', ['user_id', 'blog_id'], {
      unique: true,
      name: 'reading_lists_user_id_blog_id_unique',
    })
  },

  async down(queryInterface) {
    await queryInterface.dropTable('reading_lists')
  },
}
