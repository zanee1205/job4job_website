const express = require('express');
const router = express.Router();
const InterviewController = require('../../controllers/interviewController');

// Middleware kiểm tra đăng nhập
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập' });
  }
  next();
};

// Áp dụng middleware cho tất cả routes
router.use(requireAuth);

// Tạo lịch phỏng vấn mới
router.post('/', InterviewController.createInterview);

// Lấy danh sách lịch phỏng vấn
router.get('/', InterviewController.getInterviews);

// Lấy thông tin chi tiết lịch phỏng vấn
router.get('/:id', InterviewController.getInterviewById);

// Cập nhật lịch phỏng vấn
router.put('/:id', InterviewController.updateInterview);

// Xác nhận lịch phỏng vấn (ứng viên)
router.post('/:id/confirm', InterviewController.confirmInterview);

// Hủy lịch phỏng vấn
router.post('/:id/cancel', InterviewController.cancelInterview);

// Đánh dấu hoàn thành (nhà tuyển dụng)
router.post('/:id/complete', InterviewController.completeInterview);

// Export iCal
router.get('/:id/export/ical', InterviewController.exportICal);

module.exports = router;


