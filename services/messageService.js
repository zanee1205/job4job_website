const MessageRepository = require('../repositories/messageRepository');
const ConversationService = require('./conversationService');

const MessageService = {
  createMessage: async ({ conversationId, senderId, content }) => {
    // Kiểm tra quyền truy cập
    const hasAccess = await ConversationService.hasUserAccess(conversationId, senderId);
    if (!hasAccess) {
      throw new Error('Bạn không có quyền gửi tin nhắn trong cuộc trò chuyện này');
    }

    return await MessageRepository.createMessage({ conversationId, senderId, content });
  },

  getMessagesByConversation: async (conversationId, userId, limit, offset) => {
    // Kiểm tra quyền truy cập
    const hasAccess = await ConversationService.hasUserAccess(conversationId, userId);
    if (!hasAccess) {
      throw new Error('Bạn không có quyền xem tin nhắn trong cuộc trò chuyện này');
    }

    return await MessageRepository.getMessagesByConversation(conversationId, userId, limit, offset);
  },

  markAsRead: async (conversationId, userId) => {
    const hasAccess = await ConversationService.hasUserAccess(conversationId, userId);
    if (!hasAccess) {
      throw new Error('Bạn không có quyền truy cập cuộc trò chuyện này');
    }

    return await MessageRepository.markAsRead(conversationId, userId);
  },

  getUnreadCount: async (conversationId, userId) => {
    const hasAccess = await ConversationService.hasUserAccess(conversationId, userId);
    if (!hasAccess) {
      return 0;
    }

    return await MessageRepository.getUnreadCount(conversationId, userId);
  },

  deleteMessage: async (messageId, userId) => {
    return await MessageRepository.deleteMessage(messageId, userId);
  }
};

module.exports = MessageService;


