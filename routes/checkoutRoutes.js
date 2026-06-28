const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');
const { checkoutValidators } = require('../middleware/validators');

router.get('/', requireAuth, orderController.showCheckout);
router.post('/', requireAuth, checkoutValidators, orderController.placeOrder);

module.exports = router;
