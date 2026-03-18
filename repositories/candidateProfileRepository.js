const CandidateProfile = require('../models/candidateProfile');

const CandidateProfileRepository = {
  getAllProfiles: async () => {
    return await CandidateProfile.findAll();
  },

  getProfileById: async (id) => {
    return await CandidateProfile.findByPk(id);
  },

  getProfileByUserId: async (UserID) => {
    return await CandidateProfile.findOne({ where: { UserID } });
  },

  createProfile: async (data) => {
    return await CandidateProfile.create(data);
  },

  updateProfile: async (id, updatedData) => {
    const profile = await CandidateProfile.findByPk(id);
    if (!profile) return null;
    return await profile.update(updatedData);
  },

  deleteProfile: async (id) => {
    const profile = await CandidateProfile.findByPk(id);
    if (!profile) return null;
    return await profile.destroy();
  },
  getProfileByUserId: async (UserID) => {
    return await CandidateProfile.findAll({ where: { UserID } });
  }
};

module.exports = CandidateProfileRepository;
