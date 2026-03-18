const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Notification = sequelize.define('Notification', {
    ID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    UserID: {
        type: DataTypes.STRING,
        allowNull: false
    },
    Message: {
        type: DataTypes.STRING,
        allowNull: false
    },
    IsRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    },
    CreatedAt: {
        type: DataTypes.DATE,
        
    }
}, {
    tableName: 'Notifications',
    timestamps: false
});

module.exports = Notification;