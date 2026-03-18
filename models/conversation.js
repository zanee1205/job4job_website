const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Conversation = sequelize.define('Conversation', {
    ID: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false
    },
    User1ID: {
        type: DataTypes.STRING(450),
        allowNull: false,
        comment: 'ID của người dùng 1'
    },
    User2ID: {
        type: DataTypes.STRING(450),
        allowNull: false,
        comment: 'ID của người dùng 2'
    },
    JobID: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'ID của công việc liên quan (nếu có)'
    },
    LastMessageID: {
        type: DataTypes.UUID,
        allowNull: true,
        comment: 'ID của tin nhắn cuối cùng'
    },
    LastMessageAt: {
        type: DataTypes.DATE,
        allowNull: true,
        comment: 'Thời gian tin nhắn cuối cùng'
    },
    CreatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    }
}, {
    tableName: 'Conversations',
    timestamps: false
});

// Setup associations
Conversation.associate = (models) => {
    if (models.User) {
        Conversation.belongsTo(models.User, { foreignKey: 'User1ID', as: 'User1' });
        Conversation.belongsTo(models.User, { foreignKey: 'User2ID', as: 'User2' });
    }
};

module.exports = Conversation;


