const { Op, where, fn, col, literal } = require('sequelize');
const { Job, Employer } = require('../models/job-f'); 


const JobRepository = {
  // Lấy tất cả công việc
  getAllJobs: async () => {
    return await Job.findAll({
        include: [{
          model: Employer,
          attributes: ['ID', 'CompanyName', 'CompanyLogo']
        }]
      });
  },

  // Tìm công việc theo ID
  getJobById: async (id) => {
    return await Job.findByPk(id, {
        include: [{
          model: Employer,
          attributes: ['ID', 'CompanyName', 'CompanyLogo']
        }]
      });
  },

  // Tạo công việc mới
  createJob: async (jobData) => {
    return await Job.create(jobData);
  },

  // Cập nhật công việc
  updateJob: async (id, updatedData) => {
    const job = await Job.findByPk(id);
    if (!job) return null;
    return await job.update(updatedData);
  },

  // Xóa công việc
  deleteJob: async (id) => {
    const job = await Job.findByPk(id);
    if (!job) return null;
    return await job.destroy();
  },
  getJobsByEmployerId: async (employerId) => {
    try{
    return await Job.findAll({
      where: { EmployerID: employerId }
    });
    } catch (error) {
      console.error('Error fetching jobs by employer ID:', error);
      throw error; // Rethrow the error to be handled by the calling function
    }
  },
  getApprovedJobs: async () => {
    return await Job.findAll({
      where: { 
        Status: "approved",
        Status2: { [Op.ne]: 'locked' } // KHÔNG lấy locked
      },
      include: [{
        model: Employer,
        attributes: ['CompanyName', 'CompanyLogo']
      }],
      order: [['PostedDate', 'DESC']]
    });
  },





  

  searchJobs: async (keyword, careers) => {
    const careerArray = careers 
      ? careers.split(',').map(c => parseInt(c)).filter(c => !isNaN(c))
      : [];

    const whereCondition = {
      Status: 'approved',
      Status2: { [Op.ne]: 'locked' } 
    };


    if (careerArray.length > 0) {
      whereCondition.CategoryId = careerArray.length === 1 ? careerArray[0] : careerArray;
    }

    if (keyword) {
      
      const jobs = await Job.findAll({
        where: whereCondition,
        include: [
          {
            model: Employer,
            attributes: ['ID', 'CompanyLogo', 'CompanyName'],
            required: false
          }
        ],
        order: [['PostedDate', 'DESC']]
      });


      const keywordLower = keyword.toLowerCase();

      return jobs.filter(job => {
        return (
          (job.JobTitle && job.JobTitle.toLowerCase().includes(keywordLower)) ||
          (job.JobDescription && job.JobDescription.toLowerCase().includes(keywordLower)) ||
          (job.Requirements && job.Requirements.toLowerCase().includes(keywordLower)) ||
          (job.Salary && job.Salary.toLowerCase().includes(keywordLower)) ||
          (job.Benefits && job.Benefits.toLowerCase().includes(keywordLower)) ||
          (job.Locate && job.Locate.toLowerCase().includes(keywordLower)) ||
          
          (job.Employer && job.Employer.CompanyName && job.Employer.CompanyName.toLowerCase().includes(keywordLower))
        );
      });
    } else {
      // Nếu không có keyword thì trả luôn kết quả query
        return await Job.findAll({
          where: whereCondition,
          include: [
            {
              model: Employer,
              attributes: ['ID', 'CompanyLogo', 'CompanyName'],
              required: false
            }
          ],
          order: [['PostedDate', 'DESC']]
        });
      }
    },





  

  getAllJobsInCategory: async (categoryId) => {
    const jobs = await Job.findAll({
      where: {
        categoryId: categoryId,
        Status2: { [Op.ne]: 'locked' } // Bỏ locked
      },
      order: [['PostedDate', 'DESC']]
    });
    return jobs;
  }


  
};

module.exports = JobRepository;
