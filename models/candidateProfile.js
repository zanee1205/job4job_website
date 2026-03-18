const { DataTypes } = require('sequelize');
const sequelize = require('../config/db.js');

const CandidateProfile = sequelize.define('CandidateProfile', {
    ID: { type: DataTypes.UUID, primaryKey: true, allowNull: false, defaultValue: DataTypes.UUIDV4 },
    UserID: { type: DataTypes.UUID, allowNull: true },
    FullName: { type: DataTypes.TEXT, allowNull: true },
    Avatar: { type: DataTypes.TEXT, allowNull: true },
    CVName: { type: DataTypes.TEXT, allowNull: true },
    Phone: { type: DataTypes.STRING(20), allowNull: true },
    Email: { type: DataTypes.STRING(100), allowNull: true },
    BirthDate: { type: DataTypes.DATEONLY, allowNull: true },
    Link: { type: DataTypes.TEXT, allowNull: true },
    Address: { type: DataTypes.TEXT, allowNull: true },
    Education: { type: DataTypes.TEXT, allowNull: true },
    WorkExperience: { type: DataTypes.TEXT, allowNull: true },
    DesiredSalary: { type: DataTypes.STRING(100), allowNull: true },
    DesiredPosition: { type: DataTypes.STRING(200), allowNull: true },
    CareerObjective: { type: DataTypes.TEXT, allowNull: true }, 
    Skills: { type: DataTypes.TEXT, allowNull: true },
    Certificates: { type: DataTypes.TEXT, allowNull: true },
    Projects: { type: DataTypes.TEXT, allowNull: true },
    Hobbies: { type: DataTypes.TEXT, allowNull: true },
    Awards: { type: DataTypes.TEXT, allowNull: true },
    AdditionalInfo: { type: DataTypes.TEXT, allowNull: true },
    SnapShot : { type: DataTypes.TEXT, allowNull: true },
    LastTimeEdited: { type: DataTypes.DATE, allowNull: true },
}, {
    tableName: 'CandidateProfiles',
    timestamps: false
});

module.exports = CandidateProfile;
