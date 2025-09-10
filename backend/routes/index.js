const express = require('express');
const router = express.Router();
const auth = require('../utils/auth');
const authController = require('../controllers/authController');
const resumeController = require('../controllers/resumeController');
const reviewController = require('../controllers/reviewController');
const materialController = require('../controllers/materialsController');
const utilsController = require('../controllers/utilsController');
// const interviewController = require('../controllers/interviewController');

// Auth Routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/profile', auth(), authController.getProfile);
router.put('/auth/profile', auth(), authController.updateProfile);
router.put('/auth/change-password', auth(), authController.changePassword);

// Resume Routes
router.post('/resumes', auth(), resumeController.uploadResume);
router.get('/resumes', auth(), resumeController.getResumes);
router.get('/resumes/stats', auth(), resumeController.getResumeStats);
router.get('/resumes/:id', auth(), resumeController.getResumeById);
router.put('/resumes/:id', auth(), resumeController.updateResume);
router.delete('/resumes/:id', auth(), resumeController.deleteResume);

// Review Routes
router.post('/reviews', auth(['professional']), reviewController.createReview);
router.get('/resumes/:id/reviews', auth(), reviewController.getResumeReviews);
router.get('/reviews/given', auth(['professional']), reviewController.getGivenReviews);
router.get('/reviews/received', auth(), reviewController.getReceivedReviews);
router.put('/reviews/:id', auth(['professional']), reviewController.updateReview);
router.delete('/reviews/:id', auth(['professional', 'admin']), reviewController.deleteReview);

// Material Routes


router.post('/materials', auth(['professional']), materialController.createMaterial);
router.get('/materials', auth(), materialController.getAllMaterials);
router.get('/materials/my-materials', auth(['professional']), materialController.getMyMaterials);
router.get('/materials/purchased', auth(), materialController.getPurchasedMaterials);
router.get('/materials/:id', auth(), materialController.getMaterialById);
router.post('/materials/:id/purchase', auth(), materialController.purchaseMaterial);
router.put('/materials/:id', auth(['professional']), materialController.updateMaterial);
router.delete('/materials/:id', auth(['professional', 'admin']), materialController.deleteMaterial);

// Utility Routes
router.get('/dashboard/stats', auth(), utilsController.getDashboardStats);
router.get('/search/resumes', auth(), utilsController.searchResumes);

// // Interview Routes
// router.post('/interviews', auth(), interviewController.scheduleInterview);
// router.get('/interviews', auth(), interviewController.getUserInterviews);

module.exports = router;