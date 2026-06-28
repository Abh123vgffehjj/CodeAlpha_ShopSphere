const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { setFlash } = require('../middleware/flash');

// GET /cart
exports.viewCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.session.userId }).populate('items.product');

    // Filter out any cart items whose product was deleted by an admin
    const validItems = (cart ? cart.items : []).filter((item) => item.product);

    const subtotal = validItems.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0
    );

    res.render('cart/index', {
      title: 'Your Cart',
      items: validItems,
      subtotal,
    });
  } catch (err) {
    next(err);
  }
};

// POST /cart/add
exports.addToCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let quantity = parseInt(req.body.quantity, 10);
    if (Number.isNaN(quantity) || quantity < 1) quantity = 1;

    const product = await Product.findById(productId);
    if (!product) {
      setFlash(req, 'error', 'That product could not be found.');
      return res.redirect('/products');
    }

    if (product.stock < 1) {
      setFlash(req, 'error', 'Sorry, that product is currently out of stock.');
      return res.redirect(`/products/${productId}`);
    }

    let cart = await Cart.findOne({ user: req.session.userId });
    if (!cart) {
      cart = await Cart.create({ user: req.session.userId, items: [] });
    }

    const existingItem = cart.items.find((item) => item.product.toString() === productId);
    const requestedTotal = (existingItem ? existingItem.quantity : 0) + quantity;
    const cappedQuantity = Math.min(requestedTotal, product.stock);

    if (existingItem) {
      existingItem.quantity = cappedQuantity;
    } else {
      cart.items.push({ product: productId, quantity: cappedQuantity });
    }

    await cart.save();
    setFlash(req, 'success', `${product.name} added to your cart.`);
    res.redirect(req.body.redirectTo || '/cart');
  } catch (err) {
    next(err);
  }
};

// POST /cart/update
exports.updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.body;
    let quantity = parseInt(req.body.quantity, 10);

    const cart = await Cart.findOne({ user: req.session.userId });
    if (!cart) return res.redirect('/cart');

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) return res.redirect('/cart');

    if (Number.isNaN(quantity) || quantity < 1) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
    } else {
      const product = await Product.findById(productId);
      item.quantity = product ? Math.min(quantity, Math.max(product.stock, 1)) : quantity;
    }

    await cart.save();
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
};

// POST /cart/remove
exports.removeFromCart = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const cart = await Cart.findOne({ user: req.session.userId });
    if (cart) {
      cart.items = cart.items.filter((i) => i.product.toString() !== productId);
      await cart.save();
    }
    setFlash(req, 'success', 'Item removed from cart.');
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
};

// POST /cart/empty
exports.emptyCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate({ user: req.session.userId }, { items: [] });
    setFlash(req, 'success', 'Your cart is now empty.');
    res.redirect('/cart');
  } catch (err) {
    next(err);
  }
};
