const CandidateProfileRepository = require('../repositories/candidateProfileRepository');

const CandidateProfileService = {
  getAllProfiles: async () => {
    return await CandidateProfileRepository.getAllProfiles();
  },

  getProfileById: async (id) => {
    return await CandidateProfileRepository.getProfileById(id);
  },


  getProfileByUserId: async (UserID) => {
    return await CandidateProfileRepository.getProfileByUserId(UserID);
  },

  createProfile: async (data) => {
    return await CandidateProfileRepository.createProfile(data);
  },

  updateProfile: async (id, updatedData) => {
    return await CandidateProfileRepository.updateProfile(id, updatedData);
  },

  deleteProfile: async (id) => {
    return await CandidateProfileRepository.deleteProfile(id);
  },
  getProfileByUserId: async (userId) => {
    return await CandidateProfileRepository.getProfileByUserId(userId);
  }
};

module.exports = CandidateProfileService;
