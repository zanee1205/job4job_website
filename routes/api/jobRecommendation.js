const express = require('express');
const router = express.Router();
const JobRecommendationController = require('../../controllers/jobRecommendationController');

// Middleware kiểm tra đăng nhập
const requireAuth = (req, res, next) => {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ message: 'Vui lòng đăng nhập' });
  }
  next();
};

// Áp dụng middleware cho tất cả routes
router.use(requireAuth);

// Lấy danh sách việc làm được gợi ý
router.get('/', JobRecommendationController.getRecommendedJobs);

// Lấy các việc làm mới phù hợp
router.get('/new', JobRecommendationController.getNewMatchingJobs);

// Kiểm tra và tạo thông báo cho việc làm mới phù hợp
router.post('/check-new', JobRecommendationController.checkAndNotifyNewJobs);

module.exports = router;

