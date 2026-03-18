const JobRecommendationService = require('../services/jobRecommendationService');

const JobRecommendationController = {
  /**
   * GET /api/job-recommendations
   * Lấy danh sách việc làm được gợi ý
   * Query params: limit, offset, minScore, sortBy
   */
  async getRecommendedJobs(req, res) {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này'
        });
      }

      const userId = req.session.user.id;

      // Parse query parameters
      const limit = parseInt(req.query.limit) || 20;
      const offset = parseInt(req.query.offset) || 0;
      const minScore = parseInt(req.query.minScore) || 30;
      const sortBy = req.query.sortBy || 'score'; // 'score', 'date', 'salary'

      // Validate sortBy
      const validSortOptions = ['score', 'date', 'salary'];
      const finalSortBy = validSortOptions.includes(sortBy) ? sortBy : 'score';

      const result = await JobRecommendationService.getRecommendedJobs(userId, {
        limit,
        offset,
        minScore,
        sortBy: finalSortBy
      });

      res.status(200).json({
        success: true,
        data: result.jobs,
        pagination: {
          total: result.total,
          limit,
          offset,
          hasMore: result.hasMore
        }
      });
    } catch (error) {
      console.error('Error getting recommended jobs:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách việc làm được gợi ý',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * GET /api/job-recommendations/new
   * Lấy các việc làm mới phù hợp
   * Query params: days (mặc định 7)
   */
  async getNewMatchingJobs(req, res) {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này'
        });
      }

      const userId = req.session.user.id;
      const days = parseInt(req.query.days) || 7;

      const jobs = await JobRecommendationService.getNewMatchingJobs(userId, days);

      res.status(200).json({
        success: true,
        data: jobs,
        count: jobs.length
      });
    } catch (error) {
      console.error('Error getting new matching jobs:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi lấy danh sách việc làm mới phù hợp',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  },

  /**
   * POST /api/job-recommendations/check-new
   * Kiểm tra và tạo thông báo cho việc làm mới phù hợp
   */
  async checkAndNotifyNewJobs(req, res) {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({
          success: false,
          message: 'Vui lòng đăng nhập để sử dụng tính năng này'
        });
      }

      const userId = req.session.user.id;
      const days = parseInt(req.body.days) || 1;

      const JobNotificationService = require('../services/jobNotificationService');
      const result = await JobNotificationService.checkAndNotifyNewJobs(userId, days);

      res.status(200).json({
        success: true,
        data: result
      });
    } catch (error) {
      console.error('Error checking and notifying new jobs:', error);
      res.status(500).json({
        success: false,
        message: 'Lỗi khi kiểm tra việc làm mới',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

module.exports = JobRecommendationController;

