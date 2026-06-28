const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, orderController.orderHistory);
router.get('/:id/confirmation', requireAuth, orderController.orderConfirmation);
router.get('/:id', requireAuth, orderController.orderDetails);

module.exports = router;
