const Application = require('../models/application');
const Job = require('../models/job');
const Employer = require('../models/employer');
const User = require('../models/user');
const Category = require('../models/category');

const ApplicationRepository = {
  getAllApplications: async () => {
    return await Application.findAll();
  },

  getApplicationById: async (jobId, userId) => {
    return await Application.findOne({ where: { Job_ID: jobId, User_ID: userId } });
  },

  createApplication: async (userId, jobId, cvId, cvType) => {
    return await Application.create({
        Job_ID: jobId,
        User_ID: userId,
        CV_ID: cvId,
        CV_Type: cvType,
    });
  },

  updateApplication: async (jobId, userId, updatedData) => {
    const application = await Application.findOne({ where: { Job_ID: jobId, User_ID: userId } });
    if (!application) return null;
    return await application.update(updatedData);
  },

  deleteApplication: async (jobId, userId) => {
    const application = await Application.findOne({ where: { Job_ID: jobId, User_ID: userId } });
    if (!application) return null;
    return await application.destroy();
  },

  getAppliedJobsByUser: async (userId) => {
    const applications = await Application.findAll({
      where: { User_ID: userId },
      include: [
        {
          model: Job,
          as: 'Job',
          include: [{
                    model: Employer,
                    attributes: ['CompanyName', 'CompanyLogo']
                  }]
          
        },
        
      ],  
    });

    return applications;
  },

  

  getRecruiterJobsWithApplications: async (userId) => {
    const EmployerID = userId;

    const jobs = await Job.findAll({
        where: { EmployerID, Status: 'approved' },
        include: [
            {
                model: Application,
                as: 'Applications',
                
                
                include: [
                    {
                        model: User,
                        as: 'User'
                    }
                ]
            }
        ]
    });

    return jobs;
  },


  updateStatus: async (jobId, userId, Status) => {
    const application = await Application.findOne({ where: { Job_ID: jobId, User_ID: userId } });

    if (!application) return null; 

    application.Status = Status;
    return await application.save(); 
  },

  // Thêm method mới để lấy thống kê cho ứng viên
  getCandidateStatistics: async (userId) => {
    const { Op } = require('sequelize');
    
    try {
      // Lấy tất cả applications của user
      const applications = await Application.findAll({
        where: { User_ID: userId },
        include: [
          {
            model: Job,
            as: 'Job',
            required: false, // LEFT JOIN để lấy cả applications không có job
            include: [
              {
                model: Employer,
                as: 'Employer',
                required: false,
                attributes: ['CompanyName', 'CompanyLogo']
              },
              {
                model: Category,
                required: false,
                attributes: ['Id', 'Name']
              }
            ]
          }
        ],
        order: [['ApplyDate', 'DESC']]
      });

      // Tính toán thống kê
      const totalApplications = applications.length;
      
      const statusCounts = {
        pending: 0,
        approved: 0,
        rejected: 0
      };

      const categoryStats = {};
      const monthlyStats = {};
      const responseRate = {
        responded: 0,
        total: totalApplications
      };

      applications.forEach(app => {
        // Đếm theo status
        if (app.Status === 'pending') {
          statusCounts.pending++;
        } else if (app.Status === 'approved') {
          statusCounts.approved++;
          responseRate.responded++;
        } else if (app.Status === 'rejected') {
          statusCounts.rejected++;
          responseRate.responded++;
        }

        // Thống kê theo category
        if (app.Job && app.Job.Category && app.Job.Category.Name) {
          const categoryName = app.Job.Category.Name;
          if (!categoryStats[categoryName]) {
            categoryStats[categoryName] = 0;
          }
          categoryStats[categoryName]++;
        }

        // Thống kê theo tháng
        if (app.ApplyDate) {
          try {
            const date = new Date(app.ApplyDate);
            if (!isNaN(date.getTime())) {
              const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
              if (!monthlyStats[monthKey]) {
                monthlyStats[monthKey] = 0;
              }
              monthlyStats[monthKey]++;
            }
          } catch (dateError) {
            console.error('Error parsing date:', app.ApplyDate, dateError);
          }
        }
      });

      // Tính tỷ lệ phản hồi
      const responseRatePercent = totalApplications > 0 
        ? ((responseRate.responded / responseRate.total) * 100).toFixed(1)
        : 0;

      // Sắp xếp category stats
      const topCategories = Object.entries(categoryStats)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([name, count]) => ({ name, count }));

      // Sắp xếp monthly stats (6 tháng gần nhất)
      const sortedMonths = Object.keys(monthlyStats)
        .sort()
        .slice(-6)
        .map(month => ({
          month,
          count: monthlyStats[month]
        }));

      // Format recent applications
      const recentApplications = applications.slice(0, 5).map(app => ({
        ID: app.Job_ID,
        JobTitle: app.Job ? app.Job.JobTitle : 'N/A',
        Status: app.Status,
        ApplyDate: app.ApplyDate,
        Employer: app.Job && app.Job.Employer ? {
          CompanyName: app.Job.Employer.CompanyName,
          CompanyLogo: app.Job.Employer.CompanyLogo
        } : null
      }));

      return {
        totalApplications,
        statusCounts,
        responseRate: {
          percent: parseFloat(responseRatePercent),
          responded: responseRate.responded,
          total: responseRate.total
        },
        topCategories,
        monthlyStats: sortedMonths,
        recentApplications
      };
    } catch (error) {
      console.error('Error in getCandidateStatistics:', error);
      // Trả về object rỗng nếu có lỗi
      return {
        totalApplications: 0,
        statusCounts: {
          pending: 0,
          approved: 0,
          rejected: 0
        },
        responseRate: {
          percent: 0,
          responded: 0,
          total: 0
        },
        topCategories: [],
        monthlyStats: [],
        recentApplications: []
      };
    }
  },

};

module.exports = ApplicationRepository;
