const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Message = sequelize.define('Message', {
    ID: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    ConversationID: {
        type: DataTypes.UUID,
        allowNull: false,
        comment: 'ID của cuộc trò chuyện'
    },
    SenderID: {
        type: DataTypes.STRING(450),
        allowNull: false,
        comment: 'ID người gửi'
    },
    Content: {
        type: DataTypes.TEXT,
        allowNull: false,
        comment: 'Nội dung tin nhắn'
    },
    IsRead: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        allowNull: false,
        comment: 'Đã đọc chưa'
    },
    ReadAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Thời gian đọc'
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
    DeletedAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Thời gian xóa (soft delete)'
    }
}, {
    tableName: 'Messages',
    timestamps: false
});

Message.associate = (models) => {
    Message.belongsTo(models.User, { foreignKey: 'SenderID', as: 'Sender' });
    Message.belongsTo(models.Conversation, { foreignKey: 'ConversationID', as: 'Conversation' });
};

module.exports = Message;
