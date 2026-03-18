const { Op } = require('sequelize');
const Job = require('../models/job');
const Employer = require('../models/employer');
const Category = require('../models/category');
const Application = require('../models/application');
const JobMatchingService = require('../services/jobMatchingService');
const CandidateProfile = require('../models/candidateProfile');

const JobRecommendationRepository = {
  /**
   * Lấy danh sách việc làm được gợi ý cho ứng viên
   * @param {string} userId - ID của ứng viên
   * @param {Object} options - { limit, offset, minScore, sortBy }
   */
  async getRecommendedJobs(userId, options = {}) {
    const {
      limit = 20,
      offset = 0,
      minScore = 30, // Điểm khớp tối thiểu
      sortBy = 'score' // 'score', 'date', 'salary'
    } = options;

    try {
      // Lấy hồ sơ ứng viên
      const candidateProfile = await CandidateProfile.findOne({
        where: { UserID: userId }
      });

      if (!candidateProfile) {
        return [];
      }

      // Lấy lịch sử ứng tuyển
      const applicationHistory = await JobMatchingService.getApplicationHistory(userId);
      const appliedJobIds = applicationHistory.map(job => job.ID);

      // Lấy danh sách việc làm đã được duyệt và chưa bị khóa
      const allJobs = await Job.findAll({
        where: {
          Status: 'approved',
          Status2: { [Op.ne]: 'locked' },
          ID: { [Op.notIn]: appliedJobIds }, // Loại bỏ các việc đã ứng tuyển
          ApplicationDeadline: {
            [Op.or]: [
              { [Op.gte]: new Date() },
              { [Op.is]: null }
            ]
          }
        },
        include: [
          {
            model: Employer,
            attributes: ['ID', 'CompanyName', 'CompanyLogo']
          },
          {
            model: Category,
            attributes: ['ID', 'Name']
          }
        ],
        order: [['PostedDate', 'DESC']]
      });

      // Tính điểm khớp cho từng việc làm
      const jobsWithScores = allJobs.map(job => {
        const matchResult = JobMatchingService.calculateMatchScore(candidateProfile, job);
        
        return {
          ...job.toJSON(),
          matchScore: matchResult.score,
          matchDetails: matchResult.details,
          matchReasons: matchResult.reasons
        };
      });

      // Lọc theo điểm khớp tối thiểu
      const filteredJobs = jobsWithScores.filter(job => job.matchScore >= minScore);

      // Sắp xếp
      let sortedJobs = [...filteredJobs];
      switch (sortBy) {
        case 'score':
          sortedJobs.sort((a, b) => b.matchScore - a.matchScore);
          break;
        case 'date':
          sortedJobs.sort((a, b) => new Date(b.PostedDate) - new Date(a.PostedDate));
          break;
        case 'salary':
          sortedJobs.sort((a, b) => {
            const salaryA = this.extractSalaryValue(a.Salary);
            const salaryB = this.extractSalaryValue(b.Salary);
            return salaryB - salaryA;
          });
          break;
        default:
          sortedJobs.sort((a, b) => b.matchScore - a.matchScore);
      }

      // Phân trang
      const paginatedJobs = sortedJobs.slice(offset, offset + limit);

      return {
        jobs: paginatedJobs,
        total: filteredJobs.length,
        hasMore: offset + limit < filteredJobs.length
      };
    } catch (error) {
      console.error('Error getting recommended jobs:', error);
      throw error;
    }
  },

  /**
   * Lấy các việc làm mới phù hợp (được đăng trong 7 ngày qua)
   */
  async getNewMatchingJobs(userId, days = 7) {
    try {
      const candidateProfile = await CandidateProfile.findOne({
        where: { UserID: userId }
      });

      if (!candidateProfile) {
        return [];
      }

      const dateThreshold = new Date();
      dateThreshold.setDate(dateThreshold.getDate() - days);

      const newJobs = await Job.findAll({
        where: {
          Status: 'approved',
          Status2: { [Op.ne]: 'locked' },
          PostedDate: { [Op.gte]: dateThreshold },
          ApplicationDeadline: {
            [Op.or]: [
              { [Op.gte]: new Date() },
              { [Op.is]: null }
            ]
          }
        },
        include: [
          {
            model: Employer,
            attributes: ['ID', 'CompanyName', 'CompanyLogo']
          },
          {
            model: Category,
            attributes: ['ID', 'Name']
          }
        ],
        order: [['PostedDate', 'DESC']]
      });

      // Tính điểm khớp và lọc các việc có điểm >= 50
      const matchingJobs = newJobs
        .map(job => {
          const matchResult = JobMatchingService.calculateMatchScore(candidateProfile, job);
          return {
            ...job.toJSON(),
            matchScore: matchResult.score,
            matchDetails: matchResult.details,
            matchReasons: matchResult.reasons
          };
        })
        .filter(job => job.matchScore >= 50)
        .sort((a, b) => b.matchScore - a.matchScore);

      return matchingJobs;
    } catch (error) {
      console.error('Error getting new matching jobs:', error);
      throw error;
    }
  },

  /**
   * Trích xuất giá trị lương để so sánh
   */
  extractSalaryValue(salaryText) {
    if (!salaryText) return 0;

    const text = salaryText.toLowerCase();
    const numbers = text.match(/\d+/g);

    if (!numbers || numbers.length === 0) {
      return 0;
    }

    const num = parseInt(numbers[0]);
    
    if (text.includes('triệu') || text.includes('million')) {
      return num * 1000000;
    } else if (text.includes('nghìn') || text.includes('thousand')) {
      return num * 1000;
    }

    return num;
  }
};

module.exports = JobRecommendationRepository;


