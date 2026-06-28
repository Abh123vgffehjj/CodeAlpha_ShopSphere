const Product = require('../models/Product');
const Category = require('../models/Category');

const PRODUCTS_PER_PAGE = 9;

// GET /products
exports.listProducts = async (req, res, next) => {
  try {
    const { search, category, sort, page = 1 } = req.query;
    const filter = {};

    if (search && search.trim()) {
      filter.$text = { $search: search.trim() };
    }
    if (category && category.trim()) {
      filter.category = category;
    }

    let query = Product.find(filter).populate('category');

    switch (sort) {
      case 'price_asc':
        query = query.sort({ price: 1 });
        break;
      case 'price_desc':
        query = query.sort({ price: -1 });
        break;
      case 'rating':
        query = query.sort({ rating: -1 });
        break;
      case 'newest':
        query = query.sort({ createdAt: -1 });
        break;
      default:
        query = query.sort({ createdAt: -1 });
    }

    const currentPage = Math.max(parseInt(page, 10) || 1, 1);
    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.max(Math.ceil(totalProducts / PRODUCTS_PER_PAGE), 1);

    const products = await query
      .skip((currentPage - 1) * PRODUCTS_PER_PAGE)
      .limit(PRODUCTS_PER_PAGE);

    const categories = await Category.find().sort({ name: 1 });

    res.render('products/list', {
      title: 'Shop All Products',
      products,
      categories,
      currentPage,
      totalPages,
      query: { search: search || '', category: category || '', sort: sort || '' },
    });
  } catch (err) {
    next(err);
  }
};

// GET /products/:id
exports.showProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate('category');

    if (!product) {
      return res.status(404).render('404', { title: 'Product Not Found' });
    }

    const relatedProducts = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    }).limit(4);

    res.render('products/details', {
      title: product.name,
      product,
      relatedProducts,
    });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(404).render('404', { title: 'Product Not Found' });
    }
    next(err);
  }
};
