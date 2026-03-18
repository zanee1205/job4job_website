const CandidateProfileService = require('../services/candidateProfileService');

const CandidateProfileController = {
  getAllProfiles: async (req, res) => {
    try {
      const profiles = await CandidateProfileService.getAllProfiles();
      res.status(200).json(profiles);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách hồ sơ', error: error.message });
    }
  },

  getProfileById: async (req, res) => {
    try {
      const { id } = req.params;
      const profile = await CandidateProfileService.getProfileById(id);
      if (!profile) {
        return res.status(404).json({ message: 'Không tìm thấy hồ sơ' });
      }
      res.status(200).json(profile);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy hồ sơ theo ID', error: error.message});
    }
  },

  getProfileByUserId: async (req, res) => {
    try {
      const userid = req.session.user.id;
      
      const profile = await CandidateProfileService.getProfileByUserId(userid);
      if (!profile) {
        return res.status(404).json({ message: 'Không tìm thấy hồ sơ' });
      }
      res.status(200).json(profile);
    } catch (error) {

      res.status(500).json({ message: 'Lỗi khi lấy hồ sơ theo User ID', error: error.message });
    }
  },

  createProfile: async (req, res) => {
    try {
      const data = req.body;

      // Lấy file Avatar (nếu có)
      if (req.files?.Avatar?.[0]) {
        data.Avatar = `/images/avatars/${req.files.Avatar[0].filename}`;
      }

      // Lấy file SnapShot (nếu có)
      if (req.files?.SnapShot?.[0]) {
        data.SnapShot = `/images/snapshots/${req.files.SnapShot[0].filename}`;
      }

      const newProfile = await CandidateProfileService.createProfile(data);
      res.status(201).json(newProfile);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi tạo hồ sơ', error: error.message });
    }
  },

  updateProfile: async (req, res) => {
    try {
    const { id } = req.params;
    const updatedData = req.body;

    
    if (req.files?.Avatar?.[0]) {
      updatedData.Avatar = `/images/avatars/${req.files.Avatar[0].filename}`;
    }

    // Lấy file SnapShot (nếu có)
    if (req.files?.SnapShot?.[0]) {
      updatedData.SnapShot = `/images/snapshots/${req.files.SnapShot[0].filename}`;
    }

    const updatedProfile = await CandidateProfileService.updateProfile(id, updatedData);
    if (!updatedProfile) {
      return res.status(404).json({ message: 'Không tìm thấy hồ sơ để cập nhật' });
    }

    res.status(200).json({
      message: 'Cập nhật thành công!',
      data: updatedProfile,
      avatarUrl: updatedData.UserAvatar
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi khi cập nhật hồ sơ', error: error.message });
  }
},

  deleteProfile: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await CandidateProfileService.deleteProfile(id);
      if (!deleted) {
        return res.status(404).json({ message: 'Không tìm thấy hồ sơ để xóa' });
      }
      res.status(200).json({ message: 'Xóa hồ sơ thành công' });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi xóa hồ sơ', error: error.message });
    }
  },

  getProfileByUserId: async (req, res) => {
    try {
      const userId = req.session.user.id;
      const profiles = await CandidateProfileService.getProfileByUserId(userId);
      if (!profiles) {
        return res.status(404).json({ message: 'Không tìm thấy hồ sơ với email này' });
      }
      res.status(200).json(profiles);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy hồ sơ theo email', error: error.message });
    }
  }
};

module.exports = CandidateProfileController;
