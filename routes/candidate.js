const express = require('express');
const router = express.Router();
const CandidateProfileService = require('../services/candidateProfileService');

// =====================
// 🔒 Middleware kiểm tra quyền truy cập của ứng viên
// =====================
function isCandidate(req, res, next) {
  const user = req.session.user;
  if (!user || user.role !== 'user') {
    return res.status(403).render('accessDenied', {
      message: 'Bạn không có quyền truy cập trang này.'
    });
  }
  next();
}

// =====================
// 👤 TRANG HỒ SƠ ỨNG VIÊN
// =====================
router.get('/profile', isCandidate, async (req, res) => {
  res.render('candidate/profile', { user: req.session.user });
});

// =====================
// 🧩 TRANG TẠO CV MỚI
// =====================
router.get('/create-cv', isCandidate, async (req, res) => {
  try {
    // Lấy template từ query string (nếu không có thì mặc định là "modern")
    let selectedTemplate = req.query.template || 'modern';

    // Chỉ cho phép 3 loại hợp lệ để tránh lỗi hoặc truy cập sai
    const allowedTemplates = ['modern', 'minimal', 'creative'];
    if (!allowedTemplates.includes(selectedTemplate)) {
      selectedTemplate = 'modern';
    }

    res.render('candidate/create-cv', {
      selectedTemplate,
      user: req.session.user
    });
  } catch (error) {
    console.error('Lỗi khi tải trang tạo CV:', error);
    res.status(500).render('error', {
      message: 'Lỗi server khi tải trang tạo CV.'
    });
  }
});

// =====================
// ✏️ TRANG CHỈNH SỬA CV
// =====================
router.get('/edit-cv/:id', isCandidate, async (req, res) => {
  try {
    const profileId = req.params.id;
    const profile = await CandidateProfileService.getProfileById(profileId);

    if (!profile) {
      return res.status(404).render('notFound', {
        message: 'Không tìm thấy hồ sơ để chỉnh sửa.'
      });
    }

    res.render('candidate/edit-cv', {
      profile,
      user: req.session.user
    });
  } catch (error) {
    console.error('Lỗi khi tải hồ sơ:', error);
    res.status(500).render('error', {
      message: 'Lỗi server khi tải hồ sơ.'
    });
  }
});

// =====================
// 📤 TRANG UPLOAD CV
// =====================
router.get('/upload-cv', isCandidate, async (req, res) => {
  res.render('candidate/upload-cv', { user: req.session.user });
});

// =====================
// 📋 DANH SÁCH CÔNG VIỆC ĐÃ ỨNG TUYỂN
// =====================
router.get('/applied-job', isCandidate, async (req, res) => {
  res.render('candidate/applied-job', { user: req.session.user });
});

// =====================
// 💾 DANH SÁCH CÔNG VIỆC ĐÃ LƯU
// =====================
router.get('/saved-jobs', isCandidate, async (req, res) => {
  res.render('candidate/saved-jobs', { user: req.session.user });
});

// =====================
// 🧠 TRANG CHỌN MẪU CV
// =====================
router.get('/templates', isCandidate, (req, res) => {
  res.render('candidate/templates', { user: req.session.user });
});

// =====================
// 💬 TRANG MESSAGING (CHAT)
// =====================
router.get('/messages', isCandidate, async (req, res) => {
  res.render('candidate/messages', { user: req.session.user });
});

// =====================
// 📊 TRANG THỐNG KÊ ỨNG TUYỂN
// =====================
router.get('/statistics', isCandidate, async (req, res) => {
  res.render('candidate/statistics', { user: req.session.user });
});

// =====================
// ⭐ TRANG VIỆC LÀM ĐƯỢC GỢI Ý
// =====================
router.get('/recommended-jobs', isCandidate, async (req, res) => {
  res.render('candidate/recommended-jobs', { user: req.session.user });
});

// =====================
// 📅 TRANG LỊCH PHỎNG VẤN
// =====================
router.get('/interviews', isCandidate, async (req, res) => {
  res.render('candidate/interviews', { user: req.session.user });
});

module.exports = router;
