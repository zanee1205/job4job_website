const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Interview = sequelize.define('Interview', {
    ID: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    ApplicationID: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'ID của đơn ứng tuyển'
    },
    JobID: {
        type: DataTypes.UUID,
        allowNull: false,
        comment: 'ID của công việc'
    },
    CandidateID: {
        type: DataTypes.STRING(450),
        allowNull: false,
        comment: 'ID của ứng viên'
    },
    EmployerID: {
        type: DataTypes.UUID,
        allowNull: false,
        comment: 'ID của nhà tuyển dụng'
    },
    InterviewDate: {
        type: DataTypes.DATE,
        allowNull: false,
        comment: 'Thời gian phỏng vấn'
    },
    InterviewType: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'online',
        comment: 'Loại phỏng vấn: online hoặc offline'
    },
    Location: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Địa điểm phỏng vấn (nếu offline)'
    },
    MeetingLink: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Link phỏng vấn (nếu online)'
    },
    Duration: {
        type: DataTypes.INTEGER,
        allowNull: true,
        defaultValue: 30,
        comment: 'Thời lượng phỏng vấn (phút)'
    },
    Status: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'pending',
        comment: 'Trạng thái: pending, confirmed, cancelled, completed'
    },
    Notes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Ghi chú về buổi phỏng vấn'
    },
    CandidateNotes: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Ghi chú từ ứng viên'
    },
    ReminderSent: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Đã gửi nhắc nhở chưa'
    },
    ReminderSentAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Thời gian gửi nhắc nhở'
    },
    CreatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    UpdatedAt: {
        type: DataTypes.DATE,
        allowNull: true
    },
    CancelledAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Thời gian hủy'
    },
    CancelledBy: {
        type: DataTypes.STRING(50),
        allowNull: true,
        comment: 'Ai hủy: candidate hoặc employer'
    },
    CancellationReason: {
        type: DataTypes.TEXT,
        allowNull: true,
        comment: 'Lý do hủy'
    }
}, {
    tableName: 'Interviews',
    timestamps: false
});

Interview.associate = (models) => {
    Interview.belongsTo(models.Job, { foreignKey: 'JobID', as: 'Job' });
    Interview.belongsTo(models.User, { foreignKey: 'CandidateID', as: 'Candidate' });
    Interview.belongsTo(models.Employer, { foreignKey: 'EmployerID', as: 'Employer' });
    Interview.belongsTo(models.Application, { foreignKey: 'ApplicationID', as: 'Application' });
};

module.exports = Interview;


