const Conversation = require('../models/conversation');
const Message = require('../models/message');
const User = require('../models/user');
const sequelize = require('../config/db');
const { Op } = require('sequelize');

const ConversationRepository = {
  // Tạo hoặc lấy conversation giữa 2 user
  findOrCreateConversation: async (user1Id, user2Id, jobId = null) => {
    // Tìm conversation đã tồn tại (có thể là user1-user2 hoặc user2-user1)
    let conversation = await Conversation.findOne({
      where: {
        [Op.or]: [
          { User1ID: user1Id, User2ID: user2Id },
          { User1ID: user2Id, User2ID: user1Id }
        ],
        ...(jobId && { JobID: jobId })
      }
    });

    // Nếu chưa có thì tạo mới
    if (!conversation) {
      conversation = await Conversation.create({
        User1ID: user1Id,
        User2ID: user2Id,
        JobID: jobId
      });
    }

    return conversation;
  },

  // Lấy conversation theo ID
  getConversationById: async (conversationId) => {
    return await Conversation.findByPk(conversationId);
  },

  // Lấy tất cả conversations của một user
  getConversationsByUserId: async (userId) => {
    const conversations = await Conversation.findAll({
      where: {
        [Op.or]: [
          { User1ID: userId },
          { User2ID: userId }
        ]
      },
      include: [
        {
          model: User,
          as: 'User1',
          attributes: ['Id', 'username', 'fullname'],
          foreignKey: 'User1ID'
        },
        {
          model: User,
          as: 'User2',
          attributes: ['Id', 'username', 'fullname'],
          foreignKey: 'User2ID'
        }
      ],
      order: [[sequelize.literal('COALESCE(LastMessageAt, CreatedAt)'), 'DESC']]
    });

    // Xử lý để trả về "otherUser" và đếm unread
    const processedConversations = [];
    
    for (const conv of conversations) {
      let otherUser = conv.User1ID === userId ? conv.User2 : conv.User1;
      
      // Nếu otherUser null (do include không load được), thử load lại
      if (!otherUser) {
        const otherUserId = conv.User1ID === userId ? conv.User2ID : conv.User1ID;
        otherUser = await User.findByPk(otherUserId, {
          attributes: ['Id', 'username', 'fullname']
        });
      }
      
      // Nếu vẫn không có, bỏ qua conversation này
      if (!otherUser) {
        console.warn(`⚠️ Conversation ${conv.ID} has null otherUser, skipping...`);
        continue;
      }
      
      // Đếm số tin nhắn chưa đọc
      const unreadCount = await Message.count({
        where: {
          ConversationID: conv.ID,
          SenderID: { [Op.ne]: userId },
          IsRead: false,
          DeletedAt: null
        }
      });

      // Lấy tin nhắn cuối cùng
      const lastMessage = await Message.findOne({
        where: {
          ConversationID: conv.ID,
          DeletedAt: null
        },
        include: [{
          model: User,
          as: 'Sender',
          attributes: ['Id', 'username', 'fullname'],
          foreignKey: 'SenderID'
        }],
        order: [['CreatedAt', 'DESC']],
        limit: 1
      });

      processedConversations.push({
        ID: conv.ID,
        OtherUser: otherUser,
        LastMessage: lastMessage,
        LastMessageAt: conv.LastMessageAt || conv.CreatedAt,
        CreatedAt: conv.CreatedAt,
        JobID: conv.JobID,
        UnreadCount: unreadCount
      });
    }

    return processedConversations;
  },

  // Kiểm tra user có quyền truy cập conversation không
  hasUserAccess: async (conversationId, userId) => {
    const conversation = await Conversation.findByPk(conversationId);
    
    if (!conversation) {
      return false;
    }

    return conversation.User1ID === userId || conversation.User2ID === userId;
  },

  // Cập nhật LastMessage của conversation
  updateLastMessage: async (conversationId, messageId) => {
    const message = await Message.findByPk(messageId);
    
    if (!message) return;

    await Conversation.update(
      {
        LastMessageID: messageId,
        LastMessageAt: message.CreatedAt
      },
      {
        where: { ID: conversationId }
      }
    );
  }
};

// Setup associations - PHẢI setup trước khi query
// Đảm bảo associations được setup
try {
  if (!Conversation.associations || !Conversation.associations.User1) {
    Conversation.belongsTo(User, { foreignKey: 'User1ID', as: 'User1' });
  }
  if (!Conversation.associations || !Conversation.associations.User2) {
    Conversation.belongsTo(User, { foreignKey: 'User2ID', as: 'User2' });
  }
} catch (error) {
  // Ignore nếu đã setup rồi
  console.log('Associations already set up or error:', error.message);
}

module.exports = ConversationRepository;


