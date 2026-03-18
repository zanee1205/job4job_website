const { Op } = require('sequelize');
const sequelize = require('../config/db');
const Interview = require('../models/interview');
const Job = require('../models/job');
const User = require('../models/user');
const Employer = require('../models/employer');
const Application = require('../models/application');

const InterviewRepository = {
  /**
   * Tạo lịch phỏng vấn mới
   */
  async createInterview(interviewData) {
    return await Interview.create(interviewData);
  },

  /**
   * Lấy lịch phỏng vấn theo ID
   */
  async getInterviewById(interviewId) {
    return await Interview.findByPk(interviewId, {
      include: [
        {
          model: Job,
          as: 'Job',
          attributes: ['ID', 'JobTitle', 'JobDescription']
        },
        {
          model: User,
          as: 'Candidate',
          attributes: ['Id', 'username', 'fullname', 'email']
        },
        {
          model: Employer,
          as: 'Employer',
          attributes: ['ID', 'CompanyName', 'CompanyLogo']
        },
        {
          model: Application,
          as: 'Application',
          attributes: ['Job_ID', 'User_ID', 'Status']
        }
      ]
    });
  },

  /**
   * Lấy tất cả lịch phỏng vấn của nhà tuyển dụng
   */
  async getInterviewsByEmployer(employerId, options = {}) {
    const {
      status,
      startDate,
      endDate,
      limit,
      offset
    } = options;

    const where = {
      EmployerID: employerId
    };

    if (status) {
      where.Status = status;
    }

    if (startDate || endDate) {
      where.InterviewDate = {};
      if (startDate) {
        where.InterviewDate[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.InterviewDate[Op.lte] = new Date(endDate);
      }
    }

    const queryOptions = {
      where,
      include: [
        {
          model: Job,
          as: 'Job',
          attributes: ['ID', 'JobTitle']
        },
        {
          model: User,
          as: 'Candidate',
          attributes: ['Id', 'username', 'fullname', 'email']
        }
      ],
      order: [['InterviewDate', 'ASC']]
    };

    if (limit) {
      queryOptions.limit = limit;
    }
    if (offset) {
      queryOptions.offset = offset;
    }

    return await Interview.findAndCountAll(queryOptions);
  },

  /**
   * Lấy tất cả lịch phỏng vấn của ứng viên
   */
  async getInterviewsByCandidate(candidateId, options = {}) {
    const {
      status,
      startDate,
      endDate,
      limit,
      offset
    } = options;

    const where = {
      CandidateID: candidateId
    };

    if (status) {
      where.Status = status;
    }

    if (startDate || endDate) {
      where.InterviewDate = {};
      if (startDate) {
        where.InterviewDate[Op.gte] = new Date(startDate);
      }
      if (endDate) {
        where.InterviewDate[Op.lte] = new Date(endDate);
      }
    }

    const queryOptions = {
      where,
      include: [
        {
          model: Job,
          as: 'Job',
          attributes: ['ID', 'JobTitle', 'JobDescription']
        },
        {
          model: Employer,
          as: 'Employer',
          attributes: ['ID', 'CompanyName', 'CompanyLogo']
        }
      ],
      order: [['InterviewDate', 'ASC']]
    };

    if (limit) {
      queryOptions.limit = limit;
    }
    if (offset) {
      queryOptions.offset = offset;
    }

    return await Interview.findAndCountAll(queryOptions);
  },

  /**
   * Cập nhật lịch phỏng vấn
   */
  async updateInterview(interviewId, updateData) {
    const interview = await Interview.findByPk(interviewId);
    if (!interview) {
      return null;
    }
    
    updateData.UpdatedAt = new Date();
    return await interview.update(updateData);
  },

  /**
   * Xác nhận lịch phỏng vấn
   */
  async confirmInterview(interviewId, candidateNotes = null) {
    return await this.updateInterview(interviewId, {
      Status: 'confirmed',
      CandidateNotes: candidateNotes
    });
  },

  /**
   * Hủy lịch phỏng vấn
   */
  async cancelInterview(interviewId, cancelledBy, reason) {
    return await this.updateInterview(interviewId, {
      Status: 'cancelled',
      CancelledBy: cancelledBy,
      CancellationReason: reason,
      CancelledAt: new Date()
    });
  },

  /**
   * Đánh dấu đã hoàn thành
   */
  async completeInterview(interviewId, notes = null) {
    return await this.updateInterview(interviewId, {
      Status: 'completed',
      Notes: notes
    });
  },

  /**
   * Lấy các lịch phỏng vấn sắp tới cần nhắc nhở
   */
  async getUpcomingInterviewsForReminder(hoursBefore = 24) {
    const now = new Date();
    const reminderTime = new Date(now.getTime() + hoursBefore * 60 * 60 * 1000);

    return await Interview.findAll({
      where: {
        Status: { [Op.in]: ['pending', 'confirmed'] },
        InterviewDate: {
          [Op.gte]: now,
          [Op.lte]: reminderTime
        },
        ReminderSent: false
      },
      include: [
        {
          model: Job,
          as: 'Job',
          attributes: ['ID', 'JobTitle']
        },
        {
          model: User,
          as: 'Candidate',
          attributes: ['Id', 'username', 'fullname', 'email']
        },
        {
          model: Employer,
          as: 'Employer',
          attributes: ['ID', 'CompanyName']
        }
      ],
      order: [['InterviewDate', 'ASC']]
    });
  },

  /**
   * Đánh dấu đã gửi nhắc nhở
   */
  async markReminderSent(interviewId) {
    return await this.updateInterview(interviewId, {
      ReminderSent: true,
      ReminderSentAt: new Date()
    });
  },

  /**
   * Kiểm tra xem có lịch phỏng vấn trùng thời gian không
   */
  async checkTimeConflict(candidateId, interviewDate, duration, excludeInterviewId = null) {
    const startTime = new Date(interviewDate);
    const endTime = new Date(startTime.getTime() + duration * 60 * 1000);

    const where = {
      CandidateID: candidateId,
      Status: { [Op.in]: ['pending', 'confirmed'] },
      [Op.or]: [
        {
          InterviewDate: {
            [Op.between]: [startTime, endTime]
          }
        },
        {
          InterviewDate: {
            [Op.lte]: startTime
          },
          [Op.and]: [
            sequelize.literal(`DATE_ADD(InterviewDate, INTERVAL Duration MINUTE) >= '${startTime.toISOString()}'`)
          ]
        }
      ]
    };

    if (excludeInterviewId) {
      where.ID = { [Op.ne]: excludeInterviewId };
    }

    return await Interview.findOne({ where });
  }
};

module.exports = InterviewRepository;

