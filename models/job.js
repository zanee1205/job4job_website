const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Employer = require('./employer'); 
const Category = require('./category');

const Job = sequelize.define('Job', {
    ID:                 { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    EmployerID:         { type: DataTypes.UUID, allowNull: true },
    JobTitle:           { type: DataTypes.STRING, allowNull: false },
    JobDescription:     { type: DataTypes.STRING, allowNull: true },
    Requirements:       { type: DataTypes.STRING, allowNull: true },
    Salary:             { type: DataTypes.STRING, allowNull: true },
    Benefits:           { type: DataTypes.STRING, allowNull: true },
    JobType:            { type: DataTypes.INTEGER, allowNull: true },
    PostedDate:         { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    ApplicationDeadline:{ type: DataTypes.DATE, allowNull: true },
    Locate:             { type: DataTypes.STRING, allowNull: true },
    CategoryId:         { type: DataTypes.INTEGER, allowNull: true },
    Status:             { type: DataTypes.STRING, allowNull: true , defaultValue: 'pending' },
    Status2:             { type: DataTypes.STRING, allowNull: true , defaultValue: 'active' },
}, {
    tableName: 'Jobs',
    timestamps: false
});
Job.associate = (models) => {
    Job.belongsTo(models.Employer, { foreignKey: 'EmployerID' });

    Job.hasMany(models.Application, {
        foreignKey: 'Job_ID',
        as: 'Applications',
    });
    Job.belongsTo(models.Category, { foreignKey: 'CategoryId' });
    models.Category.hasMany(Job, { foreignKey: 'CategoryId' });
};
module.exports = Job;
