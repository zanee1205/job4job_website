const { Op } = require('sequelize');
const Notification = require('../models/notification');
const JobRecommendationService = require('./jobRecommendationService');
const CandidateProfile = require('../models/candidateProfile');

/**
 * Service xử lý thông báo việc làm mới phù hợp
 */
class JobNotificationService {
  /**
   * Kiểm tra và tạo thông báo cho các việc làm mới phù hợp
   * @param {string} userId - ID của ứng viên
   * @param {number} days - Số ngày gần đây để kiểm tra (mặc định 1 ngày)
   */
  static async checkAndNotifyNewJobs(userId, days = 1) {
    try {
      // Lấy danh sách việc làm mới phù hợp
      const newJobs = await JobRecommendationService.getNewMatchingJobs(userId, days);

      if (newJobs.length === 0) {
        return { notified: false, count: 0 };
      }

      // Kiểm tra xem đã có thông báo cho các việc này chưa
      const existingNotifications = await Notification.findAll({
        where: {
          UserID: userId,
          IsRead: false
        },
        order: [['CreatedAt', 'DESC']],
        limit: 10
      });

      // Lọc các việc chưa được thông báo
      const notifiedJobIds = existingNotifications
        .map(n => {
          try {
            const parsed = JSON.parse(n.Message || '{}');
            if (parsed.type === 'new_job_match' && parsed.data) {
              return parsed.data.jobId;
            }
            return null;
          } catch {
            // Nếu không parse được, kiểm tra xem có chứa jobId không
            return null;
          }
        })
        .filter(id => id !== null);

      const jobsToNotify = newJobs.filter(job => !notifiedJobIds.includes(job.ID));

      if (jobsToNotify.length === 0) {
        return { notified: false, count: 0 };
      }

      // Tạo thông báo cho việc làm có điểm khớp cao nhất
      const topJob = jobsToNotify[0];
      const message = jobsToNotify.length === 1
        ? `Có 1 việc làm mới phù hợp với bạn: ${topJob.JobTitle} (${topJob.matchScore}% khớp)`
        : `Có ${jobsToNotify.length} việc làm mới phù hợp với bạn. Việc làm tốt nhất: ${topJob.JobTitle} (${topJob.matchScore}% khớp)`;

      // Tạo thông báo (Type và Data sẽ được lưu trong Message nếu model không có các field này)
      const notificationData = {
        UserID: userId,
        Message: message,
        IsRead: false,
        CreatedAt: new Date()
      };

      // Thêm Type và Data vào Message nếu model không hỗ trợ
      const extendedMessage = JSON.stringify({
        message: message,
        type: 'new_job_match',
        data: {
          jobId: topJob.ID,
          jobTitle: topJob.JobTitle,
          matchScore: topJob.matchScore,
          totalNewJobs: jobsToNotify.length,
          jobIds: jobsToNotify.map(j => j.ID)
        }
      });

      notificationData.Message = extendedMessage;

      await Notification.create(notificationData);

      return {
        notified: true,
        count: jobsToNotify.length,
        topJob: {
          id: topJob.ID,
          title: topJob.JobTitle,
          matchScore: topJob.matchScore
        }
      };
    } catch (error) {
      console.error('Error checking and notifying new jobs:', error);
      throw error;
    }
  }

  /**
   * Kiểm tra và thông báo cho tất cả ứng viên có CV
   */
  static async checkAndNotifyAllCandidates(days = 1) {
    try {
      const candidates = await CandidateProfile.findAll({
        attributes: ['UserID'],
        where: {
          UserID: { [Op.ne]: null }
        }
      });

      const results = [];
      for (const candidate of candidates) {
        try {
          const result = await this.checkAndNotifyNewJobs(candidate.UserID, days);
          results.push({
            userId: candidate.UserID,
            ...result
          });
        } catch (error) {
          console.error(`Error notifying user ${candidate.UserID}:`, error);
          results.push({
            userId: candidate.UserID,
            notified: false,
            error: error.message
          });
        }
      }

      return results;
    } catch (error) {
      console.error('Error checking and notifying all candidates:', error);
      throw error;
    }
  }

  /**
   * Lấy số lượng việc làm mới phù hợp chưa được thông báo
   */
  static async getUnnotifiedJobCount(userId, days = 7) {
    try {
      const newJobs = await JobRecommendationService.getNewMatchingJobs(userId, days);

      if (newJobs.length === 0) {
        return 0;
      }

      const existingNotifications = await Notification.findAll({
        where: {
          UserID: userId,
          Type: 'new_job_match'
        },
        order: [['CreatedAt', 'DESC']],
        limit: 50
      });

      const notifiedJobIds = new Set();
      existingNotifications.forEach(n => {
        try {
          const parsed = JSON.parse(n.Message || '{}');
          if (parsed.type === 'new_job_match' && parsed.data) {
            if (parsed.data.jobIds && Array.isArray(parsed.data.jobIds)) {
              parsed.data.jobIds.forEach(id => notifiedJobIds.add(id));
            } else if (parsed.data.jobId) {
              notifiedJobIds.add(parsed.data.jobId);
            }
          }
        } catch {
          // Ignore parse errors
        }
      });

      return newJobs.filter(job => !notifiedJobIds.has(job.ID)).length;
    } catch (error) {
      console.error('Error getting unnotified job count:', error);
      return 0;
    }
  }
}

module.exports = JobNotificationService;

