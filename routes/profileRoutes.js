const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { profileValidators } = require('../middleware/validators');

router.get('/', requireAuth, authController.showProfile);
router.post('/', requireAuth, profileValidators, authController.updateProfile);

module.exports = router;
