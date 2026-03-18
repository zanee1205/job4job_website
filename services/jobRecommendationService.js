const JobRecommendationRepository = require('../repositories/jobRecommendationRepository');

const JobRecommendationService = {
  /**
   * Lấy danh sách việc làm được gợi ý
   */
  async getRecommendedJobs(userId, options = {}) {
    return await JobRecommendationRepository.getRecommendedJobs(userId, options);
  },

  /**
   * Lấy các việc làm mới phù hợp
   */
  async getNewMatchingJobs(userId, days = 7) {
    return await JobRecommendationRepository.getNewMatchingJobs(userId, days);
  }
};

module.exports = JobRecommendationService;


