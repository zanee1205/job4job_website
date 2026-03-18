const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const SavedJob = sequelize.define('SavedJob', {
  Job_ID: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  User_ID: { type: DataTypes.STRING(450), allowNull: false, primaryKey: true },
  Note: { type: DataTypes.STRING },
  SavedAt: { type: DataTypes.DATE, allowNull: false , defaultValue: DataTypes.NOW}
}, {
  tableName: 'SavedJobs',
  timestamps: false
});

module.exports = SavedJob;
