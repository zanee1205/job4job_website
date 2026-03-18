const ConversationRepository = require('../repositories/conversationRepository');

const ConversationService = {
  findOrCreateConversation: async (user1Id, user2Id, jobId = null) => {
    return await ConversationRepository.findOrCreateConversation(user1Id, user2Id, jobId);
  },

  getConversationById: async (conversationId) => {
    return await ConversationRepository.getConversationById(conversationId);
  },

  getConversationsByUserId: async (userId) => {
    return await ConversationRepository.getConversationsByUserId(userId);
  },

  hasUserAccess: async (conversationId, userId) => {
    return await ConversationRepository.hasUserAccess(conversationId, userId);
  },

  updateLastMessage: async (conversationId, messageId) => {
    return await ConversationRepository.updateLastMessage(conversationId, messageId);
  }
};

module.exports = ConversationService;


