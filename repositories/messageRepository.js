const Message = require('../models/message');
const User = require('../models/user');
const { Op } = require('sequelize');

const MessageRepository = {
  // Tạo tin nhắn mới
  createMessage: async ({ conversationId, senderId, content }) => {
    return await Message.create({
      ConversationID: conversationId,
      SenderID: senderId,
      Content: content,
      IsRead: false
    });
  },

  // Lấy tin nhắn theo conversation
  getMessagesByConversation: async (conversationId, userId, limit = 50, offset = 0) => {
    const messages = await Message.findAll({
      where: {
        ConversationID: conversationId,
        DeletedAt: null
      },
      include: [
        {
          model: User,
          as: 'Sender',
          attributes: ['Id', 'username', 'fullname'],
          foreignKey: 'SenderID'
        }
      ],
      order: [['CreatedAt', 'DESC']],
      limit: limit,
      offset: offset
    });

    // Đảo ngược để hiển thị từ cũ đến mới
    return messages.reverse();
  },

  // Đánh dấu đã đọc
  markAsRead: async (conversationId, userId) => {
    await Message.update(
      {
        IsRead: true,
        ReadAt: new Date()
      },
      {
        where: {
          ConversationID: conversationId,
          SenderID: { [Op.ne]: userId }, // Tin nhắn không phải của chính mình
          IsRead: false
        }
      }
    );
  },

  // Đếm số tin nhắn chưa đọc
  getUnreadCount: async (conversationId, userId) => {
    return await Message.count({
      where: {
        ConversationID: conversationId,
        SenderID: { [Op.ne]: userId },
        IsRead: false,
        DeletedAt: null
      }
    });
  },

  // Xóa tin nhắn (soft delete)
  deleteMessage: async (messageId, userId) => {
    const message = await Message.findByPk(messageId);
    
    if (!message || message.SenderID !== userId) {
      return false;
    }

    await Message.update(
      { DeletedAt: new Date() },
      { where: { ID: messageId } }
    );

    return true;
  }
};

// Setup associations
try {
  Message.belongsTo(User, { foreignKey: 'SenderID', as: 'Sender' });
} catch (error) {
  // Ignore nếu đã setup rồi
}

module.exports = MessageRepository;


