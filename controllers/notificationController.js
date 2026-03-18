const Notification = require('../models/notification');

// Lấy danh sách thông báo theo user
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.findAll({
            where: { UserID: req.params.userId },
            order: [['CreatedAt', 'DESC']]
        });
        res.json(notifications);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi lấy thông báo' });
    }
};

// Tạo thông báo mới
exports.createNotification = async (req, res) => {
    try {
        const { UserID, Message } = req.body;
        const notification = await Notification.create({ UserID, Message });
        res.status(201).json(notification);
    } catch (error) {
        console.error("Lỗi chi tiết:", error); // Ghi log cụ thể
        res.status(500).json({ error: 'Lỗi tạo thông báo', details: error.message });
    }
};

// Đánh dấu đã đọc
exports.markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findByPk(req.params.id);
        if (!notification) return res.status(404).json({ error: 'Không tìm thấy' });

        notification.IsRead = true;
        await notification.save();
        res.json(notification);
    } catch (error) {
        res.status(500).json({ error: 'Lỗi cập nhật' });
    }
};
// Lấy 10 thông báo mới nhất của user (API mới)
exports.getLatestNotifications = async (req, res) => {
  try {
    const { userId } = req.params;
    const notifications = await Notification.findAll({
      where: { UserID: userId },
      order: [['CreatedAt', 'DESC']],
      limit: 10
    });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ error: 'Lỗi lấy thông báo mới nhất' });
  }
};
