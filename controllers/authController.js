const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Cart = require('../models/Cart');
const { setFlash } = require('../middleware/flash');

// GET /auth/register
exports.showRegister = (req, res) => {
  res.render('auth/register', { title: 'Create Account', errors: [], formData: {} });
};

// POST /auth/register
exports.register = async (req, res, next) => {
  const errors = validationResult(req);
  const { username, email, password } = req.body;

  if (!errors.isEmpty()) {
    return res.status(400).render('auth/register', {
      title: 'Create Account',
      errors: errors.array(),
      formData: { username, email },
    });
  }

  try {
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).render('auth/register', {
        title: 'Create Account',
        errors: [{ msg: 'An account with that email already exists.' }],
        formData: { username, email },
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Give every new user an empty cart right away
    await Cart.create({ user: user._id, items: [] });

    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.userRole = user.role;

    setFlash(req, 'success', `Welcome to ShopSphere, ${user.username}!`);
    res.redirect('/');
  } catch (err) {
    next(err);
  }
};

// GET /auth/login
exports.showLogin = (req, res) => {
  res.render('auth/login', { title: 'Log In', errors: [], formData: {} });
};

// POST /auth/login
exports.login = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    const genericError = 'Invalid email or password.';

    if (!user) {
      return res.status(400).render('auth/login', {
        title: 'Log In',
        errors: [{ msg: genericError }],
        formData: { email },
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(400).render('auth/login', {
        title: 'Log In',
        errors: [{ msg: genericError }],
        formData: { email },
      });
    }

    req.session.userId = user._id;
    req.session.username = user.username;
    req.session.userRole = user.role;

    // Make sure every existing user has a cart document (covers older seed data)
    await Cart.findOneAndUpdate(
      { user: user._id },
      { $setOnInsert: { user: user._id, items: [] } },
      { upsert: true }
    );

    setFlash(req, 'success', `Welcome back, ${user.username}!`);
    const redirectTo = req.session.redirectTo || '/';
    delete req.session.redirectTo;
    res.redirect(redirectTo);
  } catch (err) {
    next(err);
  }
};

// POST /auth/logout
exports.logout = (req, res) => {
  req.session.destroy(() => {
    res.redirect('/');
  });
};

// GET /profile
exports.showProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.session.userId).select('-password');
    res.render('auth/profile', { title: 'My Profile', user, errors: [] });
  } catch (err) {
    next(err);
  }
};

// POST /profile
exports.updateProfile = async (req, res, next) => {
  const errors = validationResult(req);
  const { username, phone, address } = req.body;

  try {
    if (!errors.isEmpty()) {
      const user = await User.findById(req.session.userId).select('-password');
      return res.status(400).render('auth/profile', {
        title: 'My Profile',
        user,
        errors: errors.array(),
      });
    }

    const user = await User.findByIdAndUpdate(
      req.session.userId,
      { username, phone, address },
      { new: true, runValidators: true }
    ).select('-password');

    req.session.username = user.username;
    setFlash(req, 'success', 'Profile updated successfully.');
    res.redirect('/profile');
  } catch (err) {
    next(err);
  }
};
