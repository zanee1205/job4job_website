const SavedJobRepository = require('../repositories/savedJobRepository');

const SavedJobService = {
  getAllSavedJobs: async () => {
    return await SavedJobRepository.getAllSavedJobs();
  },

  getSavedJobById: async (jobId, userId) => {
    return await SavedJobRepository.getSavedJobById(jobId, userId);
  },

  createSavedJob: async (userid, id) => {
    return await SavedJobRepository.createSavedJob(userid, id);
  },

  updateSavedJob: async (jobId, userId, updatedData) => {
    return await SavedJobRepository.updateSavedJob(jobId, userId, updatedData);
  },

  deleteSavedJob: async (jobId, userId) => {
    return await SavedJobRepository.deleteSavedJob(jobId, userId);
  },
  getSavedJobsByUserId: async (userId) => {
    return await SavedJobRepository.getSavedJobsByUserId(userId);
  }
};

module.exports = SavedJobService;
