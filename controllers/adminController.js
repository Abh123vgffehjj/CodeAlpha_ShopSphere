const { validationResult } = require('express-validator');
const Product = require('../models/Product');
const Category = require('../models/Category');
const Order = require('../models/Order');
const User = require('../models/User');
const { setFlash } = require('../middleware/flash');

// GET /admin
exports.dashboard = async (req, res, next) => {
  try {
    const [productCount, userCount, orderCount, categoryCount, lowStock, recentOrders] =
      await Promise.all([
        Product.countDocuments(),
        User.countDocuments(),
        Order.countDocuments(),
        Category.countDocuments(),
        Product.find({ stock: { $lte: 5 } }).limit(5),
        Order.find().sort({ createdAt: -1 }).limit(5).populate('user', 'username email'),
      ]);

    const revenueResult = await Order.aggregate([
      { $match: { orderStatus: { $ne: 'Pending' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]);
    const totalRevenue = revenueResult[0] ? revenueResult[0].total : 0;

    res.render('admin/dashboard', {
      title: 'Admin Dashboard',
      productCount,
      userCount,
      orderCount,
      categoryCount,
      lowStock,
      recentOrders,
      totalRevenue,
    });
  } catch (err) {
    next(err);
  }
};

// ---------- PRODUCTS ----------

exports.listProductsAdmin = async (req, res, next) => {
  try {
    const products = await Product.find().populate('category').sort({ createdAt: -1 });
    res.render('admin/products', { title: 'Manage Products', products });
  } catch (err) {
    next(err);
  }
};

exports.showNewProductForm = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.render('admin/productForm', {
      title: 'Add Product',
      categories,
      product: {},
      errors: [],
      isEdit: false,
    });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const categories = await Category.find().sort({ name: 1 });

    if (!errors.isEmpty()) {
      return res.status(400).render('admin/productForm', {
        title: 'Add Product',
        categories,
        product: req.body,
        errors: errors.array(),
        isEdit: false,
      });
    }

    const images = req.files && req.files.length
      ? req.files.map((f) => `/uploads/products/${f.filename}`)
      : ['/images/placeholder.svg'];

    await Product.create({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      stock: req.body.stock,
      category: req.body.category,
      images,
      rating: req.body.rating || 4.5,
    });

    setFlash(req, 'success', 'Product created successfully.');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
};

exports.showEditProductForm = async (req, res, next) => {
  try {
    const [product, categories] = await Promise.all([
      Product.findById(req.params.id),
      Category.find().sort({ name: 1 }),
    ]);

    if (!product) {
      return res.status(404).render('404', { title: 'Product Not Found' });
    }

    res.render('admin/productForm', {
      title: 'Edit Product',
      categories,
      product,
      errors: [],
      isEdit: true,
    });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const categories = await Category.find().sort({ name: 1 });

    if (!errors.isEmpty()) {
      return res.status(400).render('admin/productForm', {
        title: 'Edit Product',
        categories,
        product: { ...req.body, _id: req.params.id },
        errors: errors.array(),
        isEdit: true,
      });
    }

    const updateData = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price,
      stock: req.body.stock,
      category: req.body.category,
      rating: req.body.rating || 4.5,
    };

    if (req.files && req.files.length) {
      updateData.images = req.files.map((f) => `/uploads/products/${f.filename}`);
    }

    await Product.findByIdAndUpdate(req.params.id, updateData, { runValidators: true });

    setFlash(req, 'success', 'Product updated successfully.');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    setFlash(req, 'success', 'Product deleted.');
    res.redirect('/admin/products');
  } catch (err) {
    next(err);
  }
};

// ---------- CATEGORIES ----------

exports.listCategoriesAdmin = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.render('admin/categories', { title: 'Manage Categories', categories, errors: [] });
  } catch (err) {
    next(err);
  }
};

exports.createCategory = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const categories = await Category.find().sort({ name: 1 });
      return res.status(400).render('admin/categories', {
        title: 'Manage Categories',
        categories,
        errors: errors.array(),
      });
    }

    await Category.create({ name: req.body.name });
    setFlash(req, 'success', 'Category created.');
    res.redirect('/admin/categories');
  } catch (err) {
    if (err.code === 11000) {
      setFlash(req, 'error', 'That category already exists.');
      return res.redirect('/admin/categories');
    }
    next(err);
  }
};

exports.deleteCategory = async (req, res, next) => {
  try {
    const inUse = await Product.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      setFlash(req, 'error', `Cannot delete: ${inUse} product(s) still use this category.`);
      return res.redirect('/admin/categories');
    }
    await Category.findByIdAndDelete(req.params.id);
    setFlash(req, 'success', 'Category deleted.');
    res.redirect('/admin/categories');
  } catch (err) {
    next(err);
  }
};

// ---------- USERS ----------

exports.listUsersAdmin = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.render('admin/users', { title: 'Manage Users', users });
  } catch (err) {
    next(err);
  }
};

exports.toggleAdminRole = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).render('404', { title: 'User Not Found' });
    }
    user.role = user.role === 'admin' ? 'user' : 'admin';
    await user.save();
    setFlash(req, 'success', `${user.username} is now ${user.role === 'admin' ? 'an admin' : 'a regular user'}.`);
    res.redirect('/admin/users');
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    if (req.params.id === req.session.userId.toString()) {
      setFlash(req, 'error', 'You cannot delete your own account while logged in.');
      return res.redirect('/admin/users');
    }
    await User.findByIdAndDelete(req.params.id);
    setFlash(req, 'success', 'User deleted.');
    res.redirect('/admin/users');
  } catch (err) {
    next(err);
  }
};

// ---------- ORDERS ----------

exports.listOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'username email').sort({ createdAt: -1 });
    res.render('admin/orders', { title: 'Manage Orders', orders });
  } catch (err) {
    next(err);
  }
};

exports.updateOrderStatus = async (req, res, next) => {
  try {
    const validStatuses = ['Pending', 'Processing', 'Shipped', 'Delivered'];
    if (!validStatuses.includes(req.body.orderStatus)) {
      setFlash(req, 'error', 'Invalid order status.');
      return res.redirect('/admin/orders');
    }

    await Order.findByIdAndUpdate(req.params.id, { orderStatus: req.body.orderStatus });
    setFlash(req, 'success', 'Order status updated.');
    res.redirect('/admin/orders');
  } catch (err) {
    next(err);
  }
};
