const JobRepository = require('../repositories/jobRepository');


const JobService = {
  getAllJobs: async () => {
    return await JobRepository.getAllJobs();
  },

  getJobById: async (id) => {
    return await JobRepository.getJobById(id);
  },

  createJob: async (jobData) => {
    return await JobRepository.createJob(jobData);
  },

  updateJob: async (id, updatedData) => {
    return await JobRepository.updateJob(id, updatedData);
  },

  deleteJob: async (id) => {
    return await JobRepository.deleteJob(id);
  },
  getJobByEmployerID: async (employerId) => {
    return await JobRepository.getJobsByEmployerId(employerId);
  },
  getApprovedJobs: async () => {
    return await JobRepository.getApprovedJobs();
  },
  
  getAllJobsInCategory: async (categoryId) => {
    return await  JobRepository.getAllJobsInCategory(categoryId);
  },

  searchJobs: async (keyword, careers) => {
    return await JobRepository.searchJobs(keyword, careers);
  },
};

module.exports = JobService;
