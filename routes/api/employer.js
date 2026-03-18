const express = require('express');
const router = express.Router();
const EmployerController = require('../../controllers/employerController');

// Lấy tất cả nhà tuyển dụng
router.get('/', EmployerController.getAllEmployers);

// Lấy một nhà tuyển dụng theo ID
router.get('/:id', EmployerController.getEmployerById);

// Tạo nhà tuyển dụng mới
router.post('/', EmployerController.createEmployer);

// Cập nhật nhà tuyển dụng
router.put('/:id', EmployerController.updateEmployer);

// Xoá nhà tuyển dụng
router.delete('/:id', EmployerController.deleteEmployer);

module.exports = router;
