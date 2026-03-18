const EmployerService = require('../services/employerService');

const EmployerController = {
  // Lấy tất cả nhà tuyển dụng
  getAllEmployers: async (req, res) => {
    try {
      const employers = await EmployerService.getAllEmployers();
      res.json(employers);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi lấy danh sách nhà tuyển dụng', error });
    }
  },

  // Lấy nhà tuyển dụng theo ID
  getEmployerById: async (req, res) => {
    try {
      const employer = await EmployerService.getEmployerById(req.params.id);
      if (!employer) {
        return res.status(404).json({ message: 'Không tìm thấy nhà tuyển dụng' });
      }
      res.json(employer);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi lấy nhà tuyển dụng', error });
    }
  },

  // Tạo nhà tuyển dụng mới
  createEmployer: async (req, res) => {
    try {
      data = req.body;
      data.UserID = req.session.user.id;
      const newEmployer = await EmployerService.createEmployer(data);
      res.status(201).json(newEmployer);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi tạo nhà tuyển dụng', error });
    }
  },

  // Cập nhật thông tin nhà tuyển dụng
  updateEmployer: async (req, res) => {
    try {
      const updated = await EmployerService.updateEmployer(req.params.id, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Không tìm thấy nhà tuyển dụng để cập nhật' });
      }
      res.json(updated);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi cập nhật nhà tuyển dụng', error });
    }
  },

  // Xóa nhà tuyển dụng
  deleteEmployer: async (req, res) => {
    try {
      const deleted = await EmployerService.deleteEmployer(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: 'Không tìm thấy nhà tuyển dụng để xóa' });
      }
      res.status(204).end(); // Không trả dữ liệu gì, chỉ báo xoá thành công
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi xóa nhà tuyển dụng', error });
    }
  },

  // Lấy nhà tuyển dụng theo UserID
  getEmployerByUserId: async (req, res) => {
    try {
      const userid = req.session.user.id;
      const employer = await EmployerService.getEmployerByUserId(userid);
      if (!employer) {
        return res.status(404).json({ message: 'Không tìm thấy nhà tuyển dụng cho UserID này' });
      }
      res.json(employer);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi server khi lấy nhà tuyển dụng theo UserID', error });
    }
  }
};

module.exports = EmployerController;
