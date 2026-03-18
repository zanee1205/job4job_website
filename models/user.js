
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const User = sequelize.define('User', {
    Id: {type: DataTypes.STRING, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4},
    username: { type: DataTypes.STRING, allowNull: true },
    fullname: { type: DataTypes.STRING, allowNull: true },
    email:    { type: DataTypes.STRING, allowNull: true},
    password: { type: DataTypes.STRING, allowNull: true},
    role:     { type: DataTypes.STRING, allowNull: true },
    created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    status: { type: DataTypes.STRING, allowNull: true, defaultValue: "active"},
    access_token: {type: DataTypes.STRING, allowNull: true },
    refresh_token: {type: DataTypes.STRING, allowNull: true },
}, {
    tableName: 'users',
    timestamps: false
});
User.associate = models => {
    User.hasMany(models.Application, {
        foreignKey: 'Job_ID',
        as: 'Applications',
    });
  };
module.exports = User;