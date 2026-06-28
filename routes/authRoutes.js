const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { requireAuth, redirectIfAuth } = require('../middleware/auth');
const { registerValidators, loginValidators, profileValidators } = require('../middleware/validators');

router.get('/register', redirectIfAuth, authController.showRegister);
router.post('/register', redirectIfAuth, registerValidators, authController.register);

router.get('/login', redirectIfAuth, authController.showLogin);
router.post('/login', redirectIfAuth, loginValidators, authController.login);

router.post('/logout', authController.logout);

module.exports = router;
