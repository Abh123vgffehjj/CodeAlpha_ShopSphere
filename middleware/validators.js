const { body } = require('express-validator');

exports.registerValidators = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters.')
    .matches(/^[a-zA-Z0-9_ ]+$/)
    .withMessage('Username can only contain letters, numbers, spaces, and underscores.'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address.').normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long.'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Passwords do not match.');
    }
    return true;
  }),
];

exports.loginValidators = [
  body('email').trim().isEmail().withMessage('Please enter a valid email address.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

exports.profileValidators = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 30 })
    .withMessage('Username must be between 3 and 30 characters.'),
  body('phone')
    .optional({ checkFalsy: true })
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please enter a valid phone number.'),
];

exports.checkoutValidators = [
  body('shippingAddress')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Please enter a complete shipping address (at least 10 characters).'),
  body('phone')
    .trim()
    .matches(/^[0-9+\-\s()]{7,20}$/)
    .withMessage('Please enter a valid phone number.'),
];

exports.productValidators = [
  body('name').trim().isLength({ min: 2, max: 120 }).withMessage('Product name must be 2-120 characters.'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters.'),
  body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number.'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative whole number.'),
  body('category').notEmpty().withMessage('Please select a category.'),
];

exports.categoryValidators = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Category name must be 2-50 characters.'),
];
