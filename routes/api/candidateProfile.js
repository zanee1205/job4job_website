const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const CandidateProfileController = require('../../controllers/candidateProfileController');
const fs = require('fs');

// Tạo storage chung cho nhiều loại file
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = file.fieldname === 'Avatar' 
      ? path.join(__dirname, '../../public/images/avatars')
      : path.join(__dirname, '../../public/images/snapshots');
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const originalName = path.basename(file.originalname).replace(/\s+/g, '_');
    const dir = file.fieldname === 'Avatar'
      ? path.join(__dirname, '../../public/images/avatars')
      : path.join(__dirname, '../../public/images/snapshots');
    const filePath = path.join(dir, originalName);

    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (err) {
      console.error('Lỗi khi xóa file cũ:', err);
    }

    cb(null, originalName);
  }
});

const upload = multer({ storage });

// Dùng upload.fields để nhận nhiều file: Avatar, SnapShot
router.get('/', CandidateProfileController.getAllProfiles);
router.get('/:id', CandidateProfileController.getProfileById);

router.post(
  '/',
  upload.fields([
    { name: 'Avatar', maxCount: 1 },
    { name: 'SnapShot', maxCount: 1 }
  ]),
  CandidateProfileController.createProfile
);

router.put(
  '/:id',
  upload.fields([
    { name: 'Avatar', maxCount: 1 },
    { name: 'SnapShot', maxCount: 1 }
  ]),
  CandidateProfileController.updateProfile
);

router.delete('/:id', CandidateProfileController.deleteProfile);

module.exports = router;
