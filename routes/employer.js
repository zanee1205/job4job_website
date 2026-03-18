const express = require('express');
const router = express.Router();
const EmployerService = require('../services/employerService');
const JobService = require('../services/jobService');
const authorizeEmployer = require('../middleWare/authorizeEmployer');

router.use(authorizeEmployer);

router.get('/', (req, res) => {
  res.render('recruiter_homepage');
});

router.get('/dashboard', (req, res) => {
  res.render('recruiter/dashboard');
});

router.get('/applicants', (req, res) => {
  res.render('recruiter/applicants');
});

router.get('/recruiter-info', async (req, res) => {
  res.render('recruiter/recruiter-info');
});

router.get('/interviews', (req, res) => {
  res.render('recruiter/interviews');
});

router.get('/new-job', (req, res) => {
  res.render('recruiter/new-job');
});

router.get('/jobs/:id', async (req, res) => {
  try {
    const job = await JobService.getJobById(req.params.id);
    const userid = req.session.user.id;
    const employer = await EmployerService.getEmployerByUserId(userid);

    if (!job) {
      return res.status(404).send('Không tìm thấy tin tuyển dụng');
    }

    res.render('recruiter/job-detail', { job, employer });
  } catch (error) {
    console.error(error);
    res.status(500).send('Đã xảy ra lỗi khi hiển thị chi tiết công việc');
  }
});

router.get('/edit-job/:id', async (req, res) => {
  const job = await JobService.getJobById(req.params.id);

  if (!job) {
    return res.status(404).render('404');
  }

  res.render('recruiter/edit-job', { job });
});

router.get('/messages', async (req, res) => {
  res.render('recruiter/messages', { user: req.session.user });
});

module.exports = router;
