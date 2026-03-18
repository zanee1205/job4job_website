const { get } = require('mongoose');
const SavedJob = require('../models/savedJob');

const SavedJobRepository = {
  getAllSavedJobs: async () => {
    return await SavedJob.findAll();
  },

  getSavedJobById: async (jobId, userId) => {
    return await SavedJob.findOne({ where: { Job_ID: jobId, User_ID: userId } });
  },

  createSavedJob: async (userId, jobId) => {
    return await SavedJob.create({ User_ID: userId, Job_ID: jobId });
  },

  updateSavedJob: async (jobId, userId, updatedData) => {
    const savedJob = await SavedJob.findOne({ where: { Job_ID: jobId, User_ID: userId } });
    if (!savedJob) return null;
    return await savedJob.update(updatedData);
  },

  deleteSavedJob: async (jobId, userId) => {
    const savedJob = await SavedJob.findOne({ where: { Job_ID: jobId, User_ID: userId } });
    if (!savedJob) return null;
    return await savedJob.destroy();
  },
  getSavedJobsByUserId: async (userId) => {
    try {
      return await SavedJob.findAll({
        where: { User_ID: userId }
      });
    } catch (error) {
      console.error('Error fetching saved jobs by user ID:', error);
      throw error; // Rethrow the error to be handled by the calling function
    }
  }
};

module.exports = SavedJobRepository;
