const JobType = require('../models/jobType');

const JobTypeRepository = {
  // Lấy tất cả loại công việc
  getAllJobTypes: async () => {
    return await JobType.findAll();
  },

  // Tìm loại công việc theo ID
  getJobTypeById: async (id) => {
    return await JobType.findByPk(id);
  },

  // Tạo loại công việc mới
  createJobType: async (jobTypeData) => {
    return await JobType.create(jobTypeData);
  },

  // Cập nhật loại công việc
  updateJobType: async (id, updatedData) => {
    const jobType = await JobType.findByPk(id);
    if (!jobType) return null;
    return await jobType.update(updatedData);
  },

  // Xóa loại công việc
  deleteJobType: async (id) => {
    const jobType = await JobType.findByPk(id);
    if (!jobType) return null;
    return await jobType.destroy();
  }
};

module.exports = JobTypeRepository;
