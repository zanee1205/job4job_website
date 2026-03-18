const dotenv = require('dotenv');
dotenv.config();
const express = require('express');
const http = require('http'); // Thêm dòng này
const path = require('path');
const app = express();

// Thêm Socket.IO setup
const { Server } = require('socket.io');
const server = http.createServer(app); // Thay vì app.listen trực tiếp
const io = new Server(server, {
  cors: {
    origin: "*", // Hoặc domain cụ thể của bạn
    methods: ["GET", "POST"]
  }
});

const indexRouter = require('./routes/index');  
const setUser = require('./middleWare/setUser');
const expressLayouts = require('express-ejs-layouts');

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static('public'));

const session = require('express-session');
const sessionMiddleware = session({
  secret: 'job4job_secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
});
app.use(sessionMiddleware);

// Share session với Socket.IO
io.use((socket, next) => {
  sessionMiddleware(socket.request, socket.request.res || {}, next);
});

// EJS Layouts
app.use(expressLayouts);

app.use(setUser);

// Bắt buộc sau middleware
app.use('/', indexRouter);

// Static files
app.use(express.static(path.join(__dirname, 'public')));

// View engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
const homeRoutes = require('./routes/index');
app.use('/', homeRoutes);

const admin = require('./routes/admin_render');
app.use('/admin', admin);

const employerRender = require('./routes/employer');
app.use('/recruiter', employerRender);

const userRender = require('./routes/candidate');
app.use('/candidate', userRender);

const adminRoutes = require('./routes/api/admin');
app.use('/api/admin', adminRoutes);

const userRoutes = require('./routes/api/user');
app.use('/api/users', userRoutes);

const jobRoutes = require('./routes/api/job');
app.use('/api/jobs', jobRoutes); 

const employerRoutes = require('./routes/api/employer');
app.use('/api/employers', employerRoutes);

const categoryRoutes = require('./routes/api/category');
app.use('/api/categories', categoryRoutes);

const candidateProfileController = require('./routes/api/candidateProfile');
app.use('/api/candidate-profiles', candidateProfileController);

const applicationRoutes = require('./routes/api/application');
app.use('/api/applications', applicationRoutes);

const savedJobRoutes = require('./routes/api/savedJob');
app.use('/api/saved-jobs', savedJobRoutes);

const jobTypeRoutes = require('./routes/api/jobType');
app.use('/api/job-types', jobTypeRoutes);

const uploadCVRoutes = require('./routes/api/uploadCV');
app.use('/api/upload-cv', uploadCVRoutes);

const notificationRoutes = require('./routes/api/notifications');
app.use('/api/notifications', notificationRoutes);

// Thêm routes cho messaging
const messageRoutes = require('./routes/api/message');
app.use('/api/messages', messageRoutes);

// Thêm routes cho job recommendations
const jobRecommendationRoutes = require('./routes/api/jobRecommendation');
app.use('/api/job-recommendations', jobRecommendationRoutes);

// Thêm routes cho interview scheduling
const interviewRoutes = require('./routes/api/interview');
app.use('/api/interviews', interviewRoutes);

// Socket.IO connection handler - IMPORTANT: Phải đặt sau tất cả routes
require('./socket/socketHandler')(io);

// Khởi động scheduled job cho nhắc nhở lịch phỏng vấn
const InterviewReminderService = require('./services/interviewReminderService');
InterviewReminderService.startReminderScheduler();

// Thay đổi từ app.listen sang server.listen
server.listen(process.env.PORT, () => {
  console.log(`Server is running at http://localhost:${process.env.PORT}`);
  console.log(`Socket.IO server initialized`);
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
});

// Export io để sử dụng ở nơi khác nếu cần
app.set('io', io);



