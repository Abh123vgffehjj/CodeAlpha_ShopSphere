const Cart = require('../models/Cart');

/**
 * Makes the logged-in user's basic info and live cart item count
 * available to every EJS view via res.locals, so the navbar can
 * show "Hi, username" and a cart badge without each controller
 * having to fetch this manually.
 */
async function injectViewLocals(req, res, next) {
  res.locals.currentUser = null;
  res.locals.cartCount = 0;

  if (req.session && req.session.userId) {
    res.locals.currentUser = {
      id: req.session.userId,
      username: req.session.username,
      role: req.session.userRole,
    };

    try {
      const cart = await Cart.findOne({ user: req.session.userId });
      if (cart) {
        res.locals.cartCount = cart.items.reduce((sum, item) => sum + item.quantity, 0);
      }
    } catch (err) {
      // Non-fatal: just show a 0 badge if the cart lookup fails
      res.locals.cartCount = 0;
    }
  }

  next();
}

module.exports = injectViewLocals;
