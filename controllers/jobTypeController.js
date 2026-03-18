const JobTypeService = require('../services/jobTypeService');

const JobTypeController = {
  // Lấy tất cả loại công việc
  getAllJobTypes: async (req, res) => {
    try {
      const jobTypes = await JobTypeService.getAllJobTypes();
      res.status(200).json(jobTypes);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách loại công việc', error });
    }
  },

  // Lấy loại công việc theo ID
  getJobTypeById: async (req, res) => {
    try {
      const jobType = await JobTypeService.getJobTypeById(req.params.id);
      if (!jobType) {
        return res.status(404).json({ message: 'Không tìm thấy loại công việc' });
      }
      res.status(200).json(jobType);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy loại công việc', error });
    }
  },

  // Tạo loại công việc mới
  createJobType: async (req, res) => {
    try {
      const newJobType = await JobTypeService.createJobType(req.body);
      res.status(201).json(newJobType);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi tạo loại công việc', error });
    }
  },

  // Cập nhật loại công việc
  updateJobType: async (req, res) => {
    try {
      const updatedJobType = await JobTypeService.updateJobType(req.params.id, req.body);
      if (!updatedJobType) {
        return res.status(404).json({ message: 'Không tìm thấy loại công việc để cập nhật' });
      }
      res.status(200).json(updatedJobType);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi cập nhật loại công việc', error });
    }
  },

  // Xóa loại công việc
  deleteJobType: async (req, res) => {
    try {
      const deletedJobType = await JobTypeService.deleteJobType(req.params.id);
      if (!deletedJobType) {
        return res.status(404).json({ message: 'Không tìm thấy loại công việc để xoá' });
      }
      res.status(200).json({ message: 'Đã xoá loại công việc thành công' });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi xoá loại công việc', error });
    }
  }
};

module.exports = JobTypeController;
