const JobService = require('../services/jobService');
const EmployerService = require('../services/employerService');
const SavedJobController = require('./savedJobController');


const JobController = {
  getAllJobs: async (req, res) => {
    try {
      const jobs = await JobService.getAllJobs();
      console.log(req.user);
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách công việc', error });
    }
  },

  getJobById: async (req, res) => {
    try {
      const job = await JobService.getJobById(req.params.id);
      if (!job) {
        return res.status(404).json({ message: 'Không tìm thấy công việc' });
      }
      res.status(200).json(job);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy công việc', error });
    }
  },

  createJob: async (req, res) => {
    try {
      const userid = req.session.user.id;
      const data = req.body;
      const employer = await EmployerService.getEmployerByUserId(userid);
      data.EmployerID = employer.ID;
      const newJob = await JobService.createJob(data);
      res.status(201).json(newJob);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi tạo công việc', error });
    }
  },

  updateJob: async (req, res) => {
    try {
      const updatedJob = await JobService.updateJob(req.params.id, req.body);
      if (!updatedJob) {
        return res.status(404).json({ message: 'Không tìm thấy công việc để cập nhật' });
      }
      res.status(200).json(updatedJob);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi cập nhật công việc', error });
    }
  },

  deleteJob: async (req, res) => {
    try {
      const deletedJob = await JobService.deleteJob(req.params.id);
      if (!deletedJob) {
        return res.status(404).json({ message: 'Không tìm thấy công việc để xoá' });
      }
      res.status(200).json({ message: 'Đã xoá công việc thành công' });
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi xoá công việc', error });
    }
  },

  getJobByUserID: async (req, res) => {
    try {
      const userid = req.session.user.id;
      const employer = await EmployerService.getEmployerByUserId(userid);
      if (!employer) {
        return res.status(404).json({ message: 'Không tìm thấy nhà tuyển dụng' });
      }
      const jobs = await JobService.getJobByEmployerID(employer.ID);
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy công việc của nhà tuyển dụng', error });
    }
  },

  getJobsByStatus: async (req, res) => {
    try {
      const userid = req.session.user.id;
      const employer = await EmployerService.getEmployerByUserId(userid);
      const { status } = req.query;
      const jobs = await JobService.getJobByEmployerID(employer.ID);
      const filteredJobs = jobs.filter(job => job.Status === status);
      res.status(200).json(filteredJobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy công việc theo trạng thái', error });
    }
  },

  getSavedJobs: async (req, res) => {
    try {
      const saved_jobs = await SavedJobController.getSavedJobsByUserId(req, res);

      const detailedJobs = await Promise.all(
        saved_jobs.map(async (job) => {
          return await JobService.getJobById(job.Job_ID);
        })
      );

      res.status(200).json(detailedJobs);
    } catch (error) {
      console.error("Lỗi khi lấy saved jobs:", error);
      res.status(500).json({ message: "Có lỗi xảy ra khi lấy saved jobs" });
    }
  },

  getApprovedJobs: async (req, res) => {
    try {
      const jobs = await JobService.getApprovedJobs();
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy danh sách công việc', error });
    }
  },

  getJobsByCategory: async (req, res) => {
    try {
      const { id } = req.params;
      const jobs = await JobService.getAllJobsInCategory(id);
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi lấy công việc theo danh mục', error });
    }
  },

  searchJobs: async (req, res) => {
    try {
      const { keyword, careers } = req.query;
      const jobs = await JobService.searchJobs(keyword, careers);
      res.status(200).json(jobs);
    } catch (error) {
      res.status(500).json({ message: 'Lỗi khi tìm kiếm công việc', error });
    }
  },
  toggleJobLock: async (req, res) => {
    try {
    const jobId = req.params.id;
    const { status2 } = req.body;

    if (typeof status2 === 'undefined') {
      return res.status(400).json({ success: false, message: 'Thiếu trạng thái cần cập nhật' });
    }

    const job = await JobService.getJobById(jobId);

    if (!job) {
      return res.status(404).json({ success: false, message: 'Không tìm thấy tin' });
    }

    await JobService.updateJob(jobId, { Status2: status2 });

    res.json({ success: true, newStatus: status2 });
  } catch (error) {
    console.error('Lỗi đổi trạng thái:', error);
    res.status(500).json({ success: false, message: 'Lỗi server' });
  }
  }

};



module.exports = JobController;
