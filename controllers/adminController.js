const CandidateProfile = require('../models/candidateProfile');
const CandidateProfileService = require('../services/candidateProfileService');
const EmployerService = require('../services/employerService');
const JobService = require('../services/jobService');
const UserService = require('../services/userService');
const AdminRepo = require('../repositories/adminRepository');

const AdminController = {
  renderUsersPage: async (req, res) => {
    try {
      const user = req.session.user;
      if (!user || user.role !== 'admin') {
        return res.status(403).render('accessDenied', { message: 'Bạn không có quyền truy cập trang này.' });
      }
      const users = (await UserService.getAllUsers()).filter(u => u.role !== 'admin');
      
      res.render('admin/users', { users });
    } catch (error) {
      res.render('admin/users', { users: [], error: error.message });
    }
  },

  toggleUserStatus: async (req, res) => {
    try {
      const userId = req.params.id;
      const user = await UserService.getUserById(userId);

      if (!user) {
        return res.status(404).json({ success: false, message: 'Không tìm thấy người dùng' });
      }

      const newStatus = user.status === 'active' ? 'locked' : 'active';
      await UserService.updateUserStatus(userId, newStatus);

      res.json({ success: true, newStatus });
    } catch (error) {
      console.error('Lỗi đổi trạng thái:', error);
      res.status(500).json({ success: false, message: 'Lỗi server' });
    }
  },

  renderEmployersPage: async (req, res) => {
    try {
      
      const employers = await EmployerService.getAllEmployers();
      
      res.render('admin/employers', { employers });
    } catch (error) {
      res.render('admin/employers', { employers: [], error: error.message });
    }
  },

  renderJobssPage: async (req, res) => {
    try {
      
      const jobs = await JobService.getAllJobs();
      
      res.render('admin/jobs', { jobs });
    } catch (error) {
      res.render('admin/jobs', { jobs: [], error: error.message });
    }
  },

  toggleJobStatus: async (req, res) => {
  try {
    const jobId = req.params.id;
    const { status } = req.body;

    if (typeof status === 'undefined') {
      return res.status(400).json({ success: false, message: 'Thiếu trạng thái cần cập nhật' });
    }

    const job = await JobService.getJobById(jobId);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin' });
    }

    await JobService.updateJob(jobId, { Status: status });

    res.json({ success: true, newStatus: status });
  } catch (error) {
    console.error('Lỗi đổi trạng thái:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
},


  renderCandidatesPage: async (req, res) => {
    try {
      
      const candidates = await CandidateProfileService.getAllProfiles();
      
      res.render('admin/candidates', { candidates });
    } catch (error) {
      res.render('admin/candidates', { candidates: [], error: error.message });
    }
  },
  getOverviewStats: async (req, res) => {
    try {
      const stats = await AdminRepo.getOverviewStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy dữ liệu tổng quan", error: error.message });
    }
  },

  getUserChartData: async (req, res) => {
    try {
      const data = await AdminRepo.getUserCountPerMonth();
      res.json({ success: true, data });
    } catch (error) {
      console.error("Lỗi chi tiết khi lấy biểu đồ user:", error);
      res.status(500).json({ message: 'Lỗi lấy biểu đồ người dùng', error: error.message || error.toString() });
    }
  },

  getTopCategories: async (req, res) => {
    try {
      const data = await AdminRepo.getTopCategories();
      res.json(data);
    } catch (error) {
      res.status(500).json({ message: "Lỗi lấy top danh mục", error: error.message });
    }
  },

  renderVEmployersPage: async (req, res) => {
    try {
      const recruiter = await EmployerService.getEmployerById(req.params.id);
       res.render('view-recruiter', { recruiter });
    } catch (error) {
      console.error("Lỗi chi tiết khi lấy biểu đồ user:", error);
      res.status(500).json({ message: 'Lỗi lấy biểu đồ người dùng', error: error.message || error.toString() });
    }
  },
};

module.exports = AdminController;
