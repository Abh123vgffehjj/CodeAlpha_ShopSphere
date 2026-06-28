const { validationResult } = require('express-validator');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { setFlash } = require('../middleware/flash');

// GET /checkout
exports.showCheckout = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.session.userId }).populate('items.product');
    const validItems = (cart ? cart.items : []).filter((item) => item.product);

    if (validItems.length === 0) {
      setFlash(req, 'error', 'Your cart is empty. Add something before checking out.');
      return res.redirect('/products');
    }

    const subtotal = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    const user = await User.findById(req.session.userId);

    res.render('cart/checkout', {
      title: 'Checkout',
      items: validItems,
      subtotal,
      user,
      errors: [],
    });
  } catch (err) {
    next(err);
  }
};

// POST /checkout
exports.placeOrder = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const cart = await Cart.findOne({ user: req.session.userId }).populate('items.product');
    const validItems = (cart ? cart.items : []).filter((item) => item.product);

    if (validItems.length === 0) {
      setFlash(req, 'error', 'Your cart is empty.');
      return res.redirect('/products');
    }

    const subtotal = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    if (!errors.isEmpty()) {
      const user = await User.findById(req.session.userId);
      return res.status(400).render('cart/checkout', {
        title: 'Checkout',
        items: validItems,
        subtotal,
        user,
        errors: errors.array(),
      });
    }

    // Re-check stock right before committing the order to avoid overselling
    for (const item of validItems) {
      const freshProduct = await Product.findById(item.product._id);
      if (!freshProduct || freshProduct.stock < item.quantity) {
        setFlash(
          req,
          'error',
          `Sorry, "${item.product.name}" no longer has enough stock. Please update your cart.`
        );
        return res.redirect('/cart');
      }
    }

    const orderProducts = validItems.map((item) => ({
      product: item.product._id,
      name: item.product.name,
      price: item.product.price,
      quantity: item.quantity,
    }));

    const order = await Order.create({
      user: req.session.userId,
      products: orderProducts,
      shippingAddress: req.body.shippingAddress,
      phone: req.body.phone,
      totalPrice: subtotal,
      orderStatus: 'Pending',
    });

    // Decrement stock for each purchased product
    for (const item of validItems) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: { stock: -item.quantity },
      });
    }

    // Clear the cart now that the order is placed
    cart.items = [];
    await cart.save();

    res.redirect(`/orders/${order._id}/confirmation`);
  } catch (err) {
    next(err);
  }
};

// GET /orders/:id/confirmation
exports.orderConfirmation = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!order) {
      return res.status(404).render('404', { title: 'Order Not Found' });
    }

    res.render('orders/confirmation', { title: 'Order Confirmed', order });
  } catch (err) {
    next(err);
  }
};

// GET /orders
exports.orderHistory = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.session.userId }).sort({ createdAt: -1 });
    res.render('orders/history', { title: 'My Orders', orders });
  } catch (err) {
    next(err);
  }
};

// GET /orders/:id
exports.orderDetails = async (req, res, next) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.session.userId,
    });

    if (!order) {
      return res.status(404).render('404', { title: 'Order Not Found' });
    }

    res.render('orders/details', { title: 'Order Details', order });
  } catch (err) {
    next(err);
  }
};
