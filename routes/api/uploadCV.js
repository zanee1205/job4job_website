const express = require('express');
const router = express.Router();
const CVUpLoadFileController = require('../../controllers/cvUploadFileController');
const fs = require('fs');
const multer = require('multer');
const path = require('path');


const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../../public/uploads/cv');

    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const originalName = path.basename(file.originalname).replace(/\s+/g, '_');
    const dir = path.join(__dirname, '../../public/images/snapshots');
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
const uploadcv = multer({ storage });

// Get CV files by user ID
router.get('/user/', CVUpLoadFileController.getFilesByUserId);

// Get CV file by ID
router.get('/:id', CVUpLoadFileController.getFileById);
// Get all CV files
router.get('/', CVUpLoadFileController.getAllFiles);


// Create a new CV file
router.post('/', uploadcv.single('FilePath'), CVUpLoadFileController.createFile);
// Update a CV file by ID
router.put('/:id', CVUpLoadFileController.updateFile);
// Delete a CV file by ID
router.delete('/:id', CVUpLoadFileController.deleteFile);

module.exports = router;