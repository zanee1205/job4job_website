const express = require('express');
const router = express.Router();
const AdminController = require('../../controllers/adminController');

router.post('/users/:id/toggle-status', AdminController.toggleUserStatus);

router.post('/jobs/:id/status', AdminController.toggleJobStatus);

router.get('/stats/overview', AdminController.getOverviewStats);

router.get('/stats/users-per-month', AdminController.getUserChartData);

router.get('/stats/top-categories', AdminController.getTopCategories);
module.exports = router;
