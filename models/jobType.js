const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const JobType = sequelize.define('JobType', {
    ID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        primaryKey: true,
        autoIncrement: true
    },
    JobType_Name: {
        type: DataTypes.STRING,
        allowNull: false
    }
}, {
    tableName: 'JobTypes',
    timestamps: false
});

module.exports = JobType;