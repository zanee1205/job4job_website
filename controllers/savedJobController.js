const SavedJobService = require('../services/savedJobService');

const SavedJobController = {
  getAllSavedJobs: async (req, res) => {
    try {
      const jobs = await SavedJobService.getAllSavedJobs();
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách công việc đã lưu', error: error.message });
    }
  },

  getSavedJobById: async (req, res) => {
    try {
      const { jobId, userId } = req.params;
      const job = await SavedJobService.getSavedJobById(jobId, userId);
      if (!job) {
        return res.status(404).json({ message: 'Không tìm thấy công việc đã lưu' });
      }
      res.status(200).json(job);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy công việc đã lưu', error: error.message });
    }
  },

  createSavedJob: async (req, res) => {
    try {
      const userid = req.session.user.id;
      const job = await SavedJobService.createSavedJob(userid, req.params.id);
      res.status(201).json(job);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lưu công việc', error: error.message });
    }
  },

  updateSavedJob: async (req, res) => {
    try {
      const { jobId, userId } = req.params;
      const updated = await SavedJobService.updateSavedJob(jobId, userId, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Không tìm thấy công việc đã lưu để cập nhật' });
      }
      res.status(200).json(updated);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi cập nhật công việc đã lưu', error: error.message });
    }
  },

  deleteSavedJob: async (req, res) => {
    try {
      const jobId  = req.params.id;
      const userId = req.session.user.id;
      const deleted = await SavedJobService.deleteSavedJob(jobId, userId);
      if (!deleted) {
        return res.status(404).json({ message: 'Không tìm thấy công việc đã lưu để xóa' });
      }
      res.status(200).json({ message: 'Xóa công việc đã lưu thành công' });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi xóa công việc đã lưu', error: error.message });
    }
  },
  getSavedJobsByUserId: async (req, res) => {
    try {
      const userId = req.session.user.id;
      const jobs = await SavedJobService.getSavedJobsByUserId(userId);
      if (!jobs || jobs.length === 0) {
        return res.status(404).json({ message: 'Không tìm thấy công việc đã lưu cho người dùng này' });
      }
      return jobs;
    } catch (error) {
      return res.status(500).json({ message: 'Lỗi khi lấy công việc đã lưu của người dùng', error: error.message });
    }
  }
};

module.exports = SavedJobController;
