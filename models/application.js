const { DataTypes, Model } = require('sequelize');
const sequelize = require('../config/db');

class Application extends Model {}

Application.init({
  Job_ID: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  User_ID: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
  ApplyDate: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  Status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'pending' },
  Note: { type: DataTypes.STRING },
  CV_ID: { type: DataTypes.UUID, allowNull: true },
  CV_Type: { type: DataTypes.STRING, allowNull: true },
}, {
  sequelize,
  modelName: 'Application',
  tableName: 'Applications',
  timestamps: false,
});

Application.associate = (models) => {
  Application.belongsTo(models.Job, { foreignKey: 'Job_ID', as: 'Job' });
  Application.belongsTo(models.User, { foreignKey: 'User_ID', as: 'User' });
};


module.exports = Application;
