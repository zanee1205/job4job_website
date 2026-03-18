const express = require('express');
const router = express.Router();
const ApplicationController = require('../../controllers/applicationController');

router.post('/status/:jobid/:userid', ApplicationController.updateStatus);
router.get('/user', ApplicationController.getAppliedJobsByUser);
router.get('/employer', ApplicationController.getRecruiterJobsWithApplications);
router.get('/statistics', ApplicationController.getCandidateStatistics); // Thêm route mới
router.get('/', ApplicationController.getAllApplications);
router.get('/:jobId/:cvId', ApplicationController.getApplicationById);
router.post('/:jobId/:cvId', ApplicationController.createApplication);
router.put('/:jobId/:cvId', ApplicationController.updateApplication);
router.delete('/:jobId/:cvId', ApplicationController.deleteApplication);

module.exports = router;
