const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { productValidators, categoryValidators } = require('../middleware/validators');
const upload = require('../middleware/upload');

// Every admin route requires login + admin role
router.use(requireAuth, requireAdmin);

router.get('/', adminController.dashboard);

// Products
router.get('/products', adminController.listProductsAdmin);
router.get('/products/new', adminController.showNewProductForm);
router.post('/products', upload.array('images', 5), productValidators, adminController.createProduct);
router.get('/products/:id/edit', adminController.showEditProductForm);
router.post('/products/:id', upload.array('images', 5), productValidators, adminController.updateProduct);
router.post('/products/:id/delete', adminController.deleteProduct);

// Categories
router.get('/categories', adminController.listCategoriesAdmin);
router.post('/categories', categoryValidators, adminController.createCategory);
router.post('/categories/:id/delete', adminController.deleteCategory);

// Users
router.get('/users', adminController.listUsersAdmin);
router.post('/users/:id/toggle-admin', adminController.toggleAdminRole);
router.post('/users/:id/delete', adminController.deleteUser);

// Orders
router.get('/orders', adminController.listOrdersAdmin);
router.post('/orders/:id/status', adminController.updateOrderStatus);

module.exports = router;
