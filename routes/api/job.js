const express = require('express');
const router = express.Router();
const JobController = require('../../controllers/jobController');
const JobService =  require('../../services/jobService');


router.get('/search', JobController.searchJobs);
//Lấy danh sách công việc theo id danh mục
router.get('/category/:id', JobController.getJobsByCategory);

router.get('/approved', JobController.getApprovedJobs);
// Lấy tất cả công việc
router.get('/', JobController.getAllJobs);

// Lấy công việc theo ID
router.get('/:id', JobController.getJobById);

// Tạo công việc mới
router.post('/', JobController.createJob);


router.put('/:id/lock', JobController.toggleJobLock);
// Cập nhật công việc
router.put('/:id', JobController.updateJob);

// Xoá công việc
router.delete('/:id', JobController.deleteJob);

module.exports = router;
