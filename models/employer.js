const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');
const Job = require('./job'); 

const Employer = sequelize.define('Employer', {
    ID:                 { type: DataTypes.UUID, allowNull: false, primaryKey: true, defaultValue: DataTypes.UUIDV4 },
    UserID:             { type: DataTypes.UUID, allowNull: true },
    CompanyName:        { type: DataTypes.STRING, allowNull: false },
    CompanyEmail:       { type: DataTypes.STRING, allowNull: false },
    CompanyLogo:        { type: DataTypes.STRING, allowNull: false },
    CompanySize:        { type: DataTypes.STRING, allowNull: false },
    CompanyDescription: { type: DataTypes.STRING, allowNull: false },
    LicenseDocument:    { type: DataTypes.STRING, allowNull: false },
    Status:             { type: DataTypes.STRING, allowNull: false , defaultValue: 'pending' },
}, {
    tableName: 'Employers',
    timestamps: false
});
Employer.associate = (models) => {
    Employer.hasMany(models.Job, { foreignKey: 'EmployerID' });
  };
module.exports = Employer;
