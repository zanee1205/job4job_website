const express = require('express');
const router = express.Router();
const SavedJobController = require('../../controllers/savedJobController');

router.get('/', SavedJobController.getAllSavedJobs);
router.get('/:jobId/:userId', SavedJobController.getSavedJobById);
router.post('/:id', SavedJobController.createSavedJob);
router.put('/:jobId/:userId', SavedJobController.updateSavedJob);
router.delete('/:id', SavedJobController.deleteSavedJob);

module.exports = router;
