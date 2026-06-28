const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, cartController.viewCart);
router.post('/add', requireAuth, cartController.addToCart);
router.post('/update', requireAuth, cartController.updateCartItem);
router.post('/remove', requireAuth, cartController.removeFromCart);
router.post('/empty', requireAuth, cartController.emptyCart);

module.exports = router;
