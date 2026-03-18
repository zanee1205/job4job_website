const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const multer = require('multer');
const path = require('path');
const { sql, poolConnect, pool } = require('../config/db');
const adminController = require('../controllers/adminController');
const UserController = require('../controllers/userController');
const candidateController = require('../controllers/candidateProfileController');
const jobController = require('../controllers/jobController');
const savedJobController = require('../controllers/savedJobController');
const CandidateProfileService = require('../services/candidateProfileService');
const employerController = require('../controllers/employerController');
const e = require('express');
const upload_recruiter = require('../routes/api/recruiter_uploads');
const { route } = require('./api/job');
const JobService = require('../services/jobService');
const EmployerService = require('../services/employerService');
const EmployerController = require('../controllers/employerController');
const SavedJobController = require('../controllers/savedJobController');

// Cấu hình multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/images/logos');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// Trang chủ
router.get('/', (req, res) => {
  res.render('homepage');
});






router.get('/view-cv/:id', async (req, res) => {
    const profileId = req.params.id;
    const profile = await CandidateProfileService.getProfileById(profileId);
    res.render('candidate/view-cv', {profile});
});







router.get('/getProfileByUserId', candidateController.getProfileByUserId);

router.get('/getEmployerByUserId', employerController.getEmployerByUserId);

router.get('/getJobByUserID', jobController.getJobByUserID);
router.get('/api/recruiter/jobs', jobController.getJobsByStatus);
router.get('/getSavedJobsByUserID', jobController.getSavedJobs);
router.get('/getcreatedCV', candidateController.getProfileByUserId);
router.get('/debug-session', (req, res) => {
  console.log(req.session.user); // Xem dữ liệu session
  res.send(req.session.user);
});


// Trang login/signup người dùng
router.get('/login_signup', (req, res) => {
  res.render('login_signup');
});

// Trang login/signup nhà tuyển dụng
router.get('/recruiter_login_register', (req, res) => {
  res.render('recruiter_login_register');
});

// Đăng ký tài khoản
router.post('/signup', UserController.createUser);

// Đăng nhập tài khoản
router.post('/login', UserController.Login);

// Đăng xuất
router.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Không thể đăng xuất' });
    }

    res.status(200).json({ message: 'Đăng xuất thành công' });
  });
});


router.get('/view-cv-file/:id', async (req, res) => {
  res.render('view-cv-file', {id: req.params.id});
});


router.post('/upload', upload_recruiter.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ filename: `/uploads/recruiter/${req.file.filename}` });
});




router.get('/cam-nang', (req, res) => {
  res.render('cam-nang', { 
    user: req.session.user || null 
  });
});

router.get('/admin_dashboard', (req, res) => {
  const user = req.session.user;
  if (!user || user.role !== 'admin') {
    return res.status(403).render('accessDenied', { message: 'Bạn không có quyền truy cập trang này.' });
  }
  res.render('admin_dashboard');
});

router.get('/tin-tuyen-dung', (req, res) => {
  const query = req.query;



  
  // Dữ liệu giả để test, sau này có thể thay bằng dữ liệu từ DB
  const jobs = [
    {
      id: 1,
      title: "Lập trình viên Front-end",
      company: "FPT Software",
      location: "Hà Nội",
      description: "Thành thạo ReactJS, HTML/CSS...",
      logo: "fpt.png"
    },
    {
      id: 2,
      title: "Back-end Developer",
      company: "VNG",
      location: "TP.HCM",
      description: "Biết Node.js, Express, MongoDB...",
      logo: "vng.png"
    },
    {
      id: 3,
      title: "Full-stack Developer",
      company: "TMA Solutions",
      location: "Đà Nẵng",
      description: "Có kinh nghiệm cả front lẫn back...",
      logo: "tma.png"
    }
  ];

  res.render('tin-tuyen-dung', {
    jobs,
    query 
  });
});






const Candidate = [
  { id: 1, name: "Nguyễn Văn A", email: "a@example.com", status: "passed" },
  { id: 2, name: "Trần Thị B", email: "b@example.com", status: "pending" },
  { id: 3, name: "Lê Văn C", email: "c@example.com", status: "passed" }
];
const stats = {
  totalUsers: 1420,
  totalJobs: 185,
  totalApplications: 950,
  passedCandidates: 215,
  totalEmployers: 42,
  todayVisits: 318
};
const employers = [
  {
    id: 1,
    companyName: 'DevCorp',
    email: 'hr@devcorp.com',
    jobCount: 3,
    active: true,
    createdAt: new Date()
  },
  {
    id: 2,
    companyName: 'TechWorld',
    email: 'contact@techworld.vn',
    jobCount: 1,
    active: false,
    createdAt: new Date()
  }
];

//chỉ là dữ liệu giả nha




router.get('/candidate/job-detail/:id', async (req, res) => {
  try {
    const job = await JobService.getJobById(req.params.id);

    if (!job) {
      return res.status(404).send('Không tìm thấy tin tuyển dụng');
    }

    res.render('candidate/job-detail', { job });
  } catch (error) {
    console.error(error);
    res.status(500).send('Đã xảy ra lỗi khi hiển thị chi tiết công việc');
  }
});


router.get('/view-recruiter/:id', adminController.renderVEmployersPage);



router.post('/recruiter/new-job', upload.single('logo'), (req, res) => {
  const { title, company, location, description } = req.body;
  const logo = req.file ? req.file.filename : null;

  // Lưu job vào database hoặc mảng tạm thời
  const newJob = {
    id: Date.now(), // Hoặc dùng ID từ database
    title,
    company,
    location,
    description,
    logo,
    postedAt: 'vừa xong'
  };

  //lưu vào biến toàn cục (nếu đang test)


  res.redirect('/recruiter_homepage');
});

router.post('/recruiter/delete-job/:id', async (req, res) => {
  const jobId = req.params.id;

  try {
    // Xử lý logic xóa tin (ví dụ: từ database)
    await db.run('DELETE FROM jobs WHERE id = ?', [jobId]);

    res.redirect('/recruiter/dashboard');
  } catch (error) {
    console.error('Lỗi khi xóa job:', error);
    res.status(500).send('Lỗi server khi xóa job.');
  }
});




router.get('/admin/passed-candidates', (req, res) => {
  const passed = Candidate.filter(c => c.status === 'passed');
  res.render('admin/passed-candidates', { passedCandidates: passed });
});

router.get('/admin/rejected', (req, res) => {
  const rejected = Candidate.filter(c => c.status === 'rejected');
  res.render('admin/rejected', { rejectedCandidates: rejected });
});

let systemSettings = {
  algorithm: 'basic',
  adminAccess: true,
  employerAccess: false,
  candidateView: false
};

router.get('/admin/setting', (req, res) => {
  res.render('admin/setting', { settings: systemSettings });
});

router.post('/admin/setting', (req, res) => {
  systemSettings.algorithm = req.body.algorithm || 'basic';
  systemSettings.adminAccess = req.body.adminAccess === 'on';
  systemSettings.employerAccess = req.body.employerAccess === 'on';
  systemSettings.candidateView = req.body.candidateView === 'on';
  res.redirect('/admin/setting');
});

router.get('/admin/stats', (req, res) => {
    res.render('admin/stats', { stats });
});



router.post('/admin/employers/:id/toggle', (req, res) => {
  const id = parseInt(req.params.id);

  // Giả sử đang dùng biến "employers" toàn cục
  const employer = employers.find(e => e.id === id);
  if (!employer) {
    return res.status(404).send('Không tìm thấy nhà tuyển dụng');
  }

  employer.active = !employer.active;

  res.redirect('/admin/employers');
});

router.get('/user_homepage', async (req, res) => {
  try {
    // dcm lại test
    const testUser = {
      fullname: 'Trần Văn B',
      username: 'tranvanb',
      email: 'b@gmail.com',
      role: 'user'
    };
    const jobs = [
      {
        id: 1,
        title: 'Lập trình viên Backend',
        company: 'Công ty ABC',
        location: 'Hà Nội',
        description: 'Phát triển API và quản lý cơ sở dữ liệu cho các ứng dụng web.'
      },
      {
        id: 2,
        title: 'Chuyên viên Nhân sự',
        company: 'XYZ Corp',
        location: 'TP.HCM',
        description: 'Tuyển dụng, đào tạo và đánh giá nhân viên định kỳ.'
      },
      {
        id: 3,
        title: 'Thực tập sinh Marketing',
        company: '123 Media',
        location: 'Đà Nẵng',
        description: 'Hỗ trợ chạy quảng cáo, viết nội dung và nghiên cứu thị trường.'
      },
    ];    

    res.render('user_homepage', { jobs, user: testUser });
  } catch (error) {
    console.error('Lỗi khi lấy dữ liệu jobs:', error);
    res.status(500).send('Lỗi server');
  }
});




//này của cẩm nang nghề nghiệp
router.get('/CamNang/ki-nang-phong-van', (req, res) => {
  res.render('CamNang/ki-nang-phong-van'); 
});
router.get('/CamNang/cach-viet-cv-chuyen-nghiep', (req, res) => {
  res.render('CamNang/cach-viet-cv-chuyen-nghiep'); 
});
router.get('/CamNang/lo-trinh-phat-trien-nghe-nghiep', (req, res) => {
  res.render('CamNang/lo-trinh-phat-trien-nghe-nghiep'); 
});
router.get('/CamNang/ky-nang-lam-viec-online', (req, res) => {
  res.render('CamNang/ky-nang-lam-viec-online'); 
});
router.get('/CamNang/giao-tiep-noi-cong-so', (req, res) => {
  res.render('CamNang/giao-tiep-noi-cong-so'); 
});
router.get('/CamNang/tu-duy-giai-quyet-van-de', (req, res) => {
  res.render('CamNang/tu-duy-giai-quyet-van-de'); 
});

router.get('/contact', (req, res) => {
  res.render('contact'); 
});


module.exports = router;
