const express = require('express');
const router = express.Router();
const JobTypeController = require('../../controllers/jobTypeController');

// Lấy tất cả loại công việc
router.get('/', JobTypeController.getAllJobTypes);

// Lấy loại công việc theo ID
router.get('/:id', JobTypeController.getJobTypeById);

// Tạo loại công việc mới
router.post('/', JobTypeController.createJobType);

// Cập loại nhật công việc
router.put('/:id', JobTypeController.updateJobType);

// Xoá loại công việcs
router.delete('/:id', JobTypeController.deleteJobType);

module.exports = router;
