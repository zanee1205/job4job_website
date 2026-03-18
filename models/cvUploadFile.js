const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const CVUpLoadFile = sequelize.define('CVUpLoadFile', {
    ID: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: DataTypes.UUIDV4 },
    UserID: { type: DataTypes.UUID, allowNull: true },
    FileName: { type: DataTypes.TEXT, allowNull: true },
    FilePath: { type: DataTypes.TEXT, allowNull: true },
    DateUploaded: { type: DataTypes.DATE, allowNull: true , defaultValue: DataTypes.NOW },
},{
    tableName: 'CVUpLoadFiles',
    timestamps: false
});

module.exports = CVUpLoadFile;