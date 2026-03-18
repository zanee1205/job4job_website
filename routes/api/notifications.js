const express = require('express');
const router = express.Router();
const notificationController = require('../../controllers/notificationController');

// Lấy tất cả thông báo theo user ID
router.get('/:userId', notificationController.getNotifications);
router.get('/:userId/latest', notificationController.getLatestNotifications);
// Tạo thông báo mới
router.post('/', notificationController.createNotification);

// Đánh dấu đã đọc
router.put('/:id/read', notificationController.markAsRead);


module.exports = router;
