const MessageRepository = require('../repositories/messageRepository');
const ConversationRepository = require('../repositories/conversationRepository');
const ConversationService = require('../services/conversationService');
const User = require('../models/user');

// Lưu trữ mapping giữa userId và socketId
const userSocketMap = new Map(); // userId -> socketId[]
const socketUserMap = new Map(); // socketId -> userId

// Hàm để lấy socketIds từ userId (một user có thể có nhiều tab/device)
function getSocketIdsByUserId(userId) {
  return userSocketMap.get(userId) || [];
}

// Hàm để lấy userId từ socketId
function getUserIdBySocketId(socketId) {
  return socketUserMap.get(socketId);
}

module.exports = function(io) {
  // Middleware xác thực cho Socket.IO
  io.use(async (socket, next) => {
    try {
      const session = socket.request.session;
      
      if (!session || !session.user || !session.user.id) {
        return next(new Error('Authentication failed'));
      }

      // Lưu user info vào socket
      socket.userId = session.user.id;
      socket.userRole = session.user.role;
      socket.username = session.user.username;
      
      next();
    } catch (error) {
      console.error('Socket.IO auth error:', error);
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', async (socket) => {
    const userId = socket.userId;
    const username = socket.username;

    console.log(`User connected: ${username} (${userId}) - Socket: ${socket.id}`);

    // Lưu mapping (một user có thể có nhiều socket - nhiều tab/device)
    if (!userSocketMap.has(userId)) {
      userSocketMap.set(userId, []);
    }
    userSocketMap.get(userId).push(socket.id);
    socketUserMap.set(socket.id, userId);

    // Join room với userId để nhận tin nhắn gửi đến user này
    socket.join(`user:${userId}`);

    // Gửi danh sách conversations cho user khi kết nối
    try {
      const conversations = await ConversationRepository.getConversationsByUserId(userId);
      socket.emit('conversations', conversations);
    } catch (error) {
      console.error('Error loading conversations:', error);
    }

    // Sự kiện: Join vào một conversation
    socket.on('join_conversation', async (conversationId) => {
      try {
        // Kiểm tra quyền truy cập conversation
        const hasAccess = await ConversationRepository.hasUserAccess(conversationId, userId);
        
        if (!hasAccess) {
          socket.emit('error', { message: 'Bạn không có quyền truy cập cuộc trò chuyện này' });
          return;
        }

        // Join room của conversation
        socket.join(`conversation:${conversationId}`);
        
        // Đánh dấu đã đọc tất cả tin nhắn trong conversation
        await MessageRepository.markAsRead(conversationId, userId);

        // Load lịch sử tin nhắn
        const messages = await MessageRepository.getMessagesByConversation(conversationId, userId);
        socket.emit('messages', { conversationId, messages });

        console.log(`User ${username} joined conversation ${conversationId}`);
      } catch (error) {
        console.error('Error joining conversation:', error);
        socket.emit('error', { message: 'Lỗi khi tham gia cuộc trò chuyện' });
      }
    });

    // Sự kiện: Rời khỏi conversation
    socket.on('leave_conversation', (conversationId) => {
      socket.leave(`conversation:${conversationId}`);
      console.log(`User ${username} left conversation ${conversationId}`);
    });

    // Sự kiện: Gửi tin nhắn
    socket.on('send_message', async (data) => {
      try {
        const { conversationId, content } = data;

        if (!conversationId || !content || content.trim().length === 0) {
          socket.emit('error', { message: 'Nội dung tin nhắn không hợp lệ' });
          return;
        }

        // Kiểm tra quyền truy cập
        const hasAccess = await ConversationRepository.hasUserAccess(conversationId, userId);
        if (!hasAccess) {
          socket.emit('error', { message: 'Bạn không có quyền gửi tin nhắn trong cuộc trò chuyện này' });
          return;
        }

        // Tạo tin nhắn mới
        const message = await MessageRepository.createMessage({
          conversationId,
          senderId: userId,
          content: content.trim()
        });

        // Lấy thông tin người gửi
        const sender = await User.findByPk(userId, {
          attributes: ['Id', 'username', 'fullname']
        });

        // Cập nhật LastMessage của conversation
        await ConversationRepository.updateLastMessage(conversationId, message.ID);

        // Lấy thông tin conversation để biết người nhận
        const conversation = await ConversationRepository.getConversationById(conversationId);
        const recipientId = conversation.User1ID === userId ? conversation.User2ID : conversation.User1ID;

        // Tạo object tin nhắn với thông tin đầy đủ
        const messageData = {
          ID: message.ID,
          ConversationID: conversationId,
          SenderID: userId,
          Content: message.Content,
          IsRead: false,
          CreatedAt: message.CreatedAt,
          Sender: {
            Id: sender.Id,
            username: sender.username || sender.Id,
            fullname: sender.fullname || sender.username || sender.Id
          }
        };

        // Gửi tin nhắn đến tất cả người trong conversation room
        io.to(`conversation:${conversationId}`).emit('new_message', messageData);

        // Cập nhật danh sách conversations cho cả 2 người
        try {
          const user1Conversations = await ConversationRepository.getConversationsByUserId(conversation.User1ID);
          const user2Conversations = await ConversationRepository.getConversationsByUserId(conversation.User2ID);

          io.to(`user:${conversation.User1ID}`).emit('conversations', user1Conversations);
          io.to(`user:${conversation.User2ID}`).emit('conversations', user2Conversations);
        } catch (error) {
          console.error('Error updating conversations list:', error);
        }

        console.log(`Message sent by ${username} in conversation ${conversationId}`);
      } catch (error) {
        console.error('Error sending message:', error);
        socket.emit('error', { message: 'Lỗi khi gửi tin nhắn: ' + error.message });
      }
    });

    // Sự kiện: Đánh dấu đã đọc
    socket.on('mark_as_read', async (data) => {
      try {
        const { conversationId } = data;
        
        const hasAccess = await ConversationRepository.hasUserAccess(conversationId, userId);
        if (!hasAccess) {
          return;
        }

        await MessageRepository.markAsRead(conversationId, userId);
        
        // Thông báo cho người kia biết đã đọc
        socket.to(`conversation:${conversationId}`).emit('messages_read', {
          conversationId,
          userId
        });
      } catch (error) {
        console.error('Error marking as read:', error);
      }
    });

    // Sự kiện: Typing indicator
    socket.on('typing', async (data) => {
      try {
        const { conversationId, isTyping } = data;
        
        const hasAccess = await ConversationRepository.hasUserAccess(conversationId, userId);
        if (!hasAccess) return;

        // Gửi signal typing đến tất cả người trong conversation (trừ chính mình)
        socket.to(`conversation:${conversationId}`).emit('user_typing', {
          conversationId,
          userId,
          username,
          isTyping
        });
      } catch (error) {
        console.error('Error handling typing:', error);
      }
    });

    // Sự kiện: Disconnect
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${username} (${userId}) - Socket: ${socket.id}`);
      
      // Xóa mapping
      const socketIds = userSocketMap.get(userId);
      if (socketIds) {
        const index = socketIds.indexOf(socket.id);
        if (index > -1) {
          socketIds.splice(index, 1);
        }
        if (socketIds.length === 0) {
          userSocketMap.delete(userId);
        }
      }
      socketUserMap.delete(socket.id);
    });
  });

  // Export helper functions
  return {
    getSocketIdsByUserId,
    getUserIdBySocketId
  };
};


