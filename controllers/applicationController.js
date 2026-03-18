const ApplicationService = require('../services/applicationService');
const EmployerService = require('../services/employerService');

const ApplicationController = {
  getAllApplications: async (req, res) => {
    try {
      const apps = await ApplicationService.getAllApplications();
      res.status(200).json(apps);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách ứng tuyển', error: error.message });
    }
  },

  getApplicationById: async (req, res) => {
    try {
      const { jobId, userId } = req.params;
      const app = await ApplicationService.getApplicationById(jobId, userId);
      if (!app) {
        return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển' });
      }
      res.status(200).json(app);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy đơn ứng tuyển', error: error.message });
    }
  },

  createApplication: async (req, res) => {
    try {
      const { jobId, cvId } = req.params;
      const { cvType } = req.body;
      const  userId  = req.session.user.id;
      const newApp = await ApplicationService.createApplication(userId, jobId, cvId, cvType);
      res.status(201).json(newApp);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi tạo đơn ứng tuyển', error: error.message });
    }
  },

  updateApplication: async (req, res) => {
    try {
      const { jobId, userId } = req.params;
      const updated = await ApplicationService.updateApplication(jobId, userId, req.body);
      if (!updated) {
        return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển để cập nhật' });
      }
      res.status(200).json(updated);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi cập nhật đơn ứng tuyển', error: error.message });
    }
  },

  deleteApplication: async (req, res) => {
    try {
      const { jobId, userId } = req.params;
      const deleted = await ApplicationService.deleteApplication(jobId, userId);
      if (!deleted) {
        return res.status(404).json({ message: 'Không tìm thấy đơn ứng tuyển để xóa' });
      }
      res.status(200).json({ message: 'Xóa đơn ứng tuyển thành công' });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi xóa đơn ứng tuyển', error: error.message });
    }
  },
  getAppliedJobsByUser: async (req, res) => {
    try {
      const userId = req.session.user.id;
      const appliedJobs = await ApplicationService.getAppliedJobsByUser(userId);
      res.status(200).json(appliedJobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách công việc đã ứng tuyển', error: error.message });
    }
  },

  getRecruiterJobsWithApplications: async (req, res)  => {
    try {
      const userId = req.session.user.id;
      const employerId = await EmployerService.getEmployerByUserId(userId);
      const data = await ApplicationService.getRecruiterJobsWithApplications(employerId.ID);
      res.status(200).json(data);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi thông tin danh sách ứng viên', error: error.message });
    }
  },

  updateStatus: async (req, res) => {
    try {
      const {jobid, userid} = req.params;
      const Status = req.body.Status;
      const data = await ApplicationService.updateStatus(jobid, userid, Status);
      
      res.status(200).json(data);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi đổi trạng thái applications', error: error.message });
    }
  },

  getCandidateStatistics: async (req, res) => {
    try {
      // Kiểm tra đăng nhập
      if (!req.session || !req.session.user || !req.session.user.id) {
        return res.status(401).json({ 
          success: false,
          message: 'Vui lòng đăng nhập để xem thống kê' 
        });
      }

      const userId = req.session.user.id;
      console.log('Getting statistics for user:', userId);
      
      const statistics = await ApplicationService.getCandidateStatistics(userId);
      
      console.log('Statistics result:', statistics);
      
      res.status(200).json({
        success: true,
        ...statistics
      });
    } catch (error) {
      console.error('❌ Error in getCandidateStatistics controller:', error);
      res.status(500).json({ 
        success: false,
        message: 'Lỗi khi lấy thống kê ứng viên', 
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
};

module.exports = ApplicationController;
