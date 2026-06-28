const Product = require('../models/Product');
const Category = require('../models/Category');

// GET /
exports.showHome = async (req, res, next) => {
  try {
    const [featuredProducts, categories] = await Promise.all([
      Product.find().sort({ rating: -1 }).limit(8).populate('category'),
      Category.find().sort({ name: 1 }),
    ]);

    res.render('home', {
      title: 'ShopSphere - Shop Smarter',
      featuredProducts,
      categories,
    });
  } catch (err) {
    next(err);
  }
};
