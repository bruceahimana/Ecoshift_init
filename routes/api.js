const express = require('express');
const router = express.Router();

// Import controllers
const authController = require('../controllers/authController');
const userController = require('../controllers/userController');
const projectController = require('../controllers/projectController');
const donationController = require('../controllers/donationController');
const contactController = require('../controllers/contactController');

// Auth routes
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);
router.get('/auth/me', auth, authController.getCurrentUser);
router.get('/auth/logout', authController.logout);

// User routes
router.get('/users/:id', userController.getUserById);
router.put('/users/:id', userController.updateUser);
router.delete('/users/:id', userController.deleteUser);

// Project routes
router.route('/projects')
  .get(projectController.getProjects)
  .post(projectController.createProject);

router.route('/projects/:id')
  .get(projectController.getProject)
  .put(projectController.updateProject)
  .delete(projectController.deleteProject);

// Donation routes
router.route('/donations')
  .get(donationController.getDonations)
  .post(donationController.createDonation);

router.route('/donations/:id')
  .get(donationController.getDonation)
  .put(donationController.updateDonation)
  .delete(donationController.deleteDonation);

router.get('/donations/stats/total', donationController.getDonationStats);

// Contact routes
router.route('/contact')
  .get(contactController.getContacts)
  .post(contactController.createContact);

router.route('/contact/:id')
  .get(contactController.getContact)
  .put(contactController.updateContact)
  .delete(contactController.deleteContact);

router.get('/contact/stats/total', contactController.getContactStats);

module.exports = router;