const express = require('express');
const router = express.Router();
const authorizeRole = require('../middleWare/authorizeRole');
const AdminController = require('../controllers/adminController');
const CandidateProfileService = require('../services/candidateProfileService');
const CategoriesService = require('../services/categoryService');

// Áp dụng phân quyền admin cho toàn bộ route
// router.use(authorizeRole('admin'));

// 1. Quản lý người dùng
router.get('/users', AdminController.renderUsersPage);

// 2. Quản lý nhà tuyển dụng
router.get('/employers', AdminController.renderEmployersPage);

// 3. Quản lý bài đăng
router.get('/jobs',AdminController.renderJobssPage);

// 4. Quản lý ứng viên
router.get('/candidates', AdminController.renderCandidatesPage);

router.get('/view-cv/:id', async (req, res) => {
    const profileId = req.params.id;
    const profile = await CandidateProfileService.getProfileById(profileId);
    res.render('admin/view-cv', {profile});
});

// 5. Quản lý đơn ứng tuyển
router.get('/applications', (req, res) => {
    res.render('admin/applications');
});

// 6. Báo cáo & thống kê
router.get('/statistics', (req, res) => {
    res.render('admin/statistics');
});

// 7. Phản hồi & Báo cáo
router.get('/feedbacks', (req, res) => {
    res.render('admin/feedbacks');
});

// 8. Danh mục hệ thống
router.get('/categories', async(req, res) => {
    const categories = await CategoriesService.getAllCategories();
    res.render('admin/categories',{categories});
});

// 9. Nội dung website
router.get('/content', (req, res) => {
    res.render('admin/content');
});

// 10. Bảo mật & hệ thống
router.get('/settings', (req, res) => {
    res.render('admin/settings');
});

module.exports = router;
