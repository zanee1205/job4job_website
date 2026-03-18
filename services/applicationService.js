const ApplicationRepository = require('../repositories/applicationRepository');

const ApplicationService = {
  getAllApplications: async () => {
    return await ApplicationRepository.getAllApplications();
  },

  getApplicationById: async (jobId, userId) => {
    return await ApplicationRepository.getApplicationById(jobId, userId);
  },

  createApplication: async (userId, jobId, cvId, cvType) => {
    return await ApplicationRepository.createApplication(userId, jobId, cvId, cvType);
  },

  updateApplication: async (jobId, userId, updatedData) => {
    return await ApplicationRepository.updateApplication(jobId, userId, updatedData);
  },

  deleteApplication: async (jobId, userId) => {
    return await ApplicationRepository.deleteApplication(jobId, userId);
  },
  getAppliedJobsByUser: async (userId) => {
    return await ApplicationRepository.getAppliedJobsByUser(userId);
  },
  getRecruiterJobsWithApplications: async (userId) => {
    return await ApplicationRepository.getRecruiterJobsWithApplications(userId);
  },
  updateStatus: async(jobId, userId, Status) => {
    return await ApplicationRepository.updateStatus(jobId, userId, Status);
  },

  // Thêm method mới
  getCandidateStatistics: async (userId) => {
    return await ApplicationRepository.getCandidateStatistics(userId);
  },
};

module.exports = ApplicationService;
