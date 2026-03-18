const MessageService = require('../services/messageService');
const ConversationService = require('../services/conversationService');
const User = require('../models/user');

const MessageController = {
  /**
   * Tạo conversation mới hoặc lấy conversation đã có giữa 2 người dùng
   * POST /api/messages/conversations
   * Body: { otherUserId: string, jobId?: string }
   */
  createOrGetConversation: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này' 
        });
      }

      const userId = req.session.user.id;
      const { otherUserId, jobId } = req.body;

      // Validate input
      if (!otherUserId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu thông tin người nhận (otherUserId)' 
        });
      }

      // Không cho phép tự nhắn cho chính mình
      if (userId === otherUserId) {
        return res.status(400).json({ 
          success: false,
          message: 'Không thể tự nhắn cho chính mình' 
        });
      }

      // Kiểm tra user tồn tại
      const otherUser = await User.findByPk(otherUserId);
      if (!otherUser) {
        return res.status(404).json({ 
          success: false,
          message: 'Không tìm thấy người dùng' 
        });
      }

      // Tạo hoặc lấy conversation
      const conversation = await ConversationService.findOrCreateConversation(
        userId,
        otherUserId,
        jobId || null
      );

      // Lấy thông tin đầy đủ của conversation để trả về
      const conversationDetail = await ConversationService.getConversationById(conversation.ID);
      
      // Xác định người còn lại trong conversation
      const otherUserInConv = conversationDetail.User1ID === userId 
        ? conversationDetail.User2ID 
        : conversationDetail.User1ID;

      // Lấy thông tin user
      const otherUserInfo = await User.findByPk(otherUserInConv, {
        attributes: ['Id', 'username', 'fullname', 'email']
      });

      res.status(200).json({
        success: true,
        data: {
          ...conversation.toJSON(),
          OtherUser: otherUserInfo
        }
      });
    } catch (error) {
      console.error('Error creating/getting conversation:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi tạo/lấy cuộc trò chuyện', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Lấy danh sách tất cả conversations của user hiện tại
   * GET /api/messages/conversations
   */
  getConversations: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        console.error('❌ [getConversations] User not authenticated');
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này' 
        });
      }

      const userId = req.session.user.id;
      console.log('📋 [getConversations] Getting conversations for user:', userId);
      
      // Lấy danh sách conversations
      const conversations = await ConversationService.getConversationsByUserId(userId);
      
      console.log('✅ [getConversations] Found', conversations?.length || 0, 'conversations');

      res.status(200).json({
        success: true,
        data: conversations || [],
        count: conversations?.length || 0
      });
    } catch (error) {
      console.error('❌ [getConversations] Error getting conversations:', error);
      console.error('❌ [getConversations] Error stack:', error.stack);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy danh sách cuộc trò chuyện', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Lấy thông tin chi tiết của một conversation
   * GET /api/messages/conversations/:conversationId
   */
  getConversationDetail: async (req, res) => {
    try {
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập' 
        });
      }

      const userId = req.session.user.id;
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu conversation ID' 
        });
      }

      // Kiểm tra quyền truy cập
      const hasAccess = await ConversationService.hasUserAccess(conversationId, userId);
      if (!hasAccess) {
        return res.status(403).json({ 
          success: false,
          message: 'Bạn không có quyền truy cập cuộc trò chuyện này' 
        });
      }

      // Lấy thông tin conversation
      const conversation = await ConversationService.getConversationById(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ 
          success: false,
          message: 'Không tìm thấy cuộc trò chuyện' 
        });
      }

      // Xác định người còn lại
      const otherUserId = conversation.User1ID === userId 
        ? conversation.User2ID 
        : conversation.User1ID;

      const otherUser = await User.findByPk(otherUserId, {
        attributes: ['Id', 'username', 'fullname', 'email']
      });

      // Đếm số tin nhắn chưa đọc
      const unreadCount = await MessageService.getUnreadCount(conversationId, userId);

      res.status(200).json({
        success: true,
        data: {
          ...conversation.toJSON(),
          OtherUser: otherUser,
          UnreadCount: unreadCount
        }
      });
    } catch (error) {
      console.error('Error getting conversation detail:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy thông tin cuộc trò chuyện', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Lấy tin nhắn trong conversation
   * GET /api/messages/conversations/:conversationId/messages
   * Query: ?limit=50&offset=0
   */
  getMessages: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này' 
        });
      }

      const userId = req.session.user.id;
      const { conversationId } = req.params;
      
      // Validate conversationId
      if (!conversationId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu conversation ID' 
        });
      }

      // Parse query parameters
      const limit = Math.min(parseInt(req.query.limit) || 50, 100); // Tối đa 100
      const offset = Math.max(parseInt(req.query.offset) || 0, 0);

      // Lấy tin nhắn (service sẽ kiểm tra quyền truy cập)
      const messages = await MessageService.getMessagesByConversation(
        conversationId,
        userId,
        limit,
        offset
      );

      res.status(200).json({
        success: true,
        data: messages,
        count: messages.length,
        limit,
        offset
      });
    } catch (error) {
      console.error('Error getting messages:', error);
      
      // Xử lý lỗi permission
      if (error.message && error.message.includes('quyền')) {
        return res.status(403).json({ 
          success: false,
          message: error.message 
        });
      }

      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy tin nhắn', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Đánh dấu tất cả tin nhắn trong conversation là đã đọc
   * PUT /api/messages/conversations/:conversationId/read
   */
  markAsRead: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này' 
        });
      }

      const userId = req.session.user.id;
      const { conversationId } = req.params;

      // Validate conversationId
      if (!conversationId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu conversation ID' 
        });
      }

      // Đánh dấu đã đọc (service sẽ kiểm tra quyền truy cập)
      await MessageService.markAsRead(conversationId, userId);

      res.status(200).json({
        success: true,
        message: 'Đã đánh dấu đọc thành công'
      });
    } catch (error) {
      console.error('Error marking as read:', error);
      
      // Xử lý lỗi permission
      if (error.message && error.message.includes('quyền')) {
        return res.status(403).json({ 
          success: false,
          message: error.message 
        });
      }

      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi đánh dấu đã đọc', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Lấy số tin nhắn chưa đọc của một conversation
   * GET /api/messages/conversations/:conversationId/unread-count
   */
  getUnreadCount: async (req, res) => {
    try {
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập' 
        });
      }

      const userId = req.session.user.id;
      const { conversationId } = req.params;

      if (!conversationId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu conversation ID' 
        });
      }

      const unreadCount = await MessageService.getUnreadCount(conversationId, userId);

      res.status(200).json({
        success: true,
        data: {
          conversationId,
          unreadCount
        }
      });
    } catch (error) {
      console.error('Error getting unread count:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy số tin nhắn chưa đọc', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Xóa một tin nhắn (soft delete)
   * DELETE /api/messages/messages/:messageId
   */
  deleteMessage: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này' 
        });
      }

      const userId = req.session.user.id;
      const { messageId } = req.params;

      // Validate messageId
      if (!messageId) {
        return res.status(400).json({ 
          success: false,
          message: 'Thiếu message ID' 
        });
      }

      // Xóa tin nhắn (chỉ cho phép xóa tin nhắn của chính mình)
      const deleted = await MessageService.deleteMessage(messageId, userId);
      
      if (!deleted) {
        return res.status(403).json({ 
          success: false,
          message: 'Bạn không có quyền xóa tin nhắn này hoặc tin nhắn không tồn tại' 
        });
      }

      res.status(200).json({
        success: true,
        message: 'Xóa tin nhắn thành công'
      });
    } catch (error) {
      console.error('Error deleting message:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi xóa tin nhắn', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * Lấy tổng số tin nhắn chưa đọc của tất cả conversations
   * GET /api/messages/unread-total
   */
  getTotalUnreadCount: async (req, res) => {
    try {
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập' 
        });
      }

      const userId = req.session.user.id;

      // Lấy tất cả conversations
      const conversations = await ConversationService.getConversationsByUserId(userId);
      
      // Tính tổng số tin nhắn chưa đọc
      let totalUnread = 0;
      for (const conv of conversations) {
        totalUnread += conv.UnreadCount || 0;
      }

      res.status(200).json({
        success: true,
        data: {
          totalUnread
        }
      });
    } catch (error) {
      console.error('Error getting total unread count:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy tổng số tin nhắn chưa đọc', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

module.exports = MessageController;


