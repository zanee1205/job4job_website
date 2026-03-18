const multer = require('multer');
const path = require('path');
const fs = require('fs');

// 🗂️ Tạo đường dẫn tuyệt đối đến thư mục upload
const uploadFolder = path.join(__dirname, '../../public/uploads/recruiter');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // 📁 Nếu thư mục chưa tồn tại thì tạo mới
    if (!fs.existsSync(uploadFolder)) {
      fs.mkdirSync(uploadFolder, { recursive: true });
    }
    cb(null, uploadFolder);
  },

  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, ext);
    const timestamp = Date.now();

    // 🧠 Đổi tên file để tránh trùng tên
    const finalName = `${baseName}-${timestamp}${ext}`;
    cb(null, finalName);
  }
});

const upload_recruiter = multer({ storage });

module.exports = upload_recruiter;
