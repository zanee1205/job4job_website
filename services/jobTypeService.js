const JobTypeRepository = require('../repositories/jobTypeRepository');

const JobTypeService = {
  getAllJobTypes: async () => {
    return await JobTypeRepository.getAllJobTypes();
  },

  getJobTypeById: async (id) => {
    return await JobTypeRepository.getJobTypeById(id);
  },

  createJobType: async (jobTypeData) => {
    return await JobTypeRepository.createJobType(jobTypeData);
  },

  updateJobType: async (id, updatedData) => {
    return await JobTypeRepository.updateJobType(id, updatedData);
  },

  deleteJobType: async (id) => {
    return await JobTypeRepository.deleteJobType(id);
  }
};

module.exports = JobTypeService;
