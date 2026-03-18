const express = require('express');
const router = express.Router();

// Load controller
const MessageController = require('../../controllers/messageController');

// Kiểm tra controller có đủ function chưa
if (!MessageController ||
    typeof MessageController.createOrGetConversation !== 'function' ||
    typeof MessageController.getConversations !== 'function' ||
    typeof MessageController.getMessages !== 'function' ||
    typeof MessageController.markAsRead !== 'function' ||
    typeof MessageController.deleteMessage !== 'function') {

    console.error("❌ LỖI: Một số hàm trong MessageController không phải là function!");
}

// Middleware kiểm tra đăng nhập
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập' });
  }
  next();
};

// Áp dụng middleware cho tất cả routes
router.use(requireAuth);

// ------------------------------------
// API cho hệ thống nhắn tin
// ------------------------------------

// ➕ Tạo hoặc lấy conversation
router.post('/conversations', MessageController.createOrGetConversation);

// 📄 Lấy danh sách conversations
router.get('/conversations', MessageController.getConversations);

// 📋 Lấy thông tin chi tiết của một conversation
router.get('/conversations/:conversationId', MessageController.getConversationDetail);

// 💬 Lấy tin nhắn của 1 conversation
router.get('/conversations/:conversationId/messages', MessageController.getMessages);

// ✔ Đánh dấu đã đọc tin nhắn
router.put('/conversations/:conversationId/read', MessageController.markAsRead);

// 🔢 Lấy số tin nhắn chưa đọc của một conversation
router.get('/conversations/:conversationId/unread-count', MessageController.getUnreadCount);

// ❌ Xóa tin nhắn
router.delete('/messages/:messageId', MessageController.deleteMessage);

// 📊 Lấy tổng số tin nhắn chưa đọc của tất cả conversations
router.get('/unread-total', MessageController.getTotalUnreadCount);

module.exports = router;
