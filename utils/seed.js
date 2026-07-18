require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Cart = require('../models/Cart');
const Order = require('../models/Order');

const CATEGORY_NAMES = ['Electronics', 'Apparel', 'Home & Kitchen', 'Books', 'Sports & Outdoors'];

// Each product has its own curated Unsplash image URL.
// source.unsplash.com serves free, high-quality photos by keyword — no API key needed.
const PRODUCT_SEED = [
  {
    name: 'Wireless Noise-Cancelling Headphones', category: 'Electronics', price: 129.99, stock: 24, rating: 4.7,
    description: 'Over-ear Bluetooth headphones with active noise cancellation and 30-hour battery life. Perfect for commutes, travel, or just tuning out the world.',
    images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80'],
  },
  {
    name: 'Smart Fitness Watch', category: 'Electronics', price: 89.5, stock: 40, rating: 4.4,
    description: 'Track steps, heart rate, and sleep with a 7-day battery and always-on display. Water resistant up to 50 meters.',
    images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'],
  },
  {
    name: 'Portable Bluetooth Speaker', category: 'Electronics', price: 49.99, stock: 0, rating: 4.2,
    description: 'Compact speaker with surprisingly rich bass, 12-hour playtime, and a rugged, splash-proof shell.',
    images: ['https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&q=80'],
  },
  {
    name: 'USB-C Fast Charger (65W)', category: 'Electronics', price: 24.99, stock: 60, rating: 4.6,
    description: 'Compact GaN charger that powers laptops and phones alike. Folding plug for easy travel.',
    images: ['https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=600&q=80'],
  },
  {
    name: "Men's Classic Crew Tee", category: 'Apparel', price: 19.99, stock: 100, rating: 4.3,
    description: '100% combed cotton tee with a relaxed fit. Pre-shrunk and built to hold its shape wash after wash.',
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80'],
  },
  {
    name: "Women's Lightweight Rain Jacket", category: 'Apparel', price: 64.0, stock: 35, rating: 4.5,
    description: 'Packable, waterproof shell with sealed seams and adjustable hood. Folds into its own pocket.',
    images: ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&q=80'],
  },
  {
    name: 'Everyday Canvas Sneakers', category: 'Apparel', price: 42.5, stock: 5, rating: 4.1,
    description: 'Low-top canvas sneakers with a cushioned insole, designed for all-day comfort.',
    images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'],
  },
  {
    name: 'Merino Wool Beanie', category: 'Apparel', price: 22.0, stock: 50, rating: 4.6,
    description: 'Soft, breathable merino wool beanie that keeps you warm without the itch.',
    images: ['https://images.unsplash.com/photo-1576871337622-98d48d1cf531?w=600&q=80'],
  },
  {
    name: 'Ceramic Nonstick Frying Pan (12")', category: 'Home & Kitchen', price: 38.0, stock: 28, rating: 4.5,
    description: 'PFOA-free ceramic coating for easy cleanup, with an ergonomic stay-cool handle.',
    images: ['https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600&q=80'],
  },
  {
    name: 'Stainless Steel French Press', category: 'Home & Kitchen', price: 29.99, stock: 45, rating: 4.4,
    description: 'Double-wall insulated French press that brews rich coffee and keeps it hot longer.',
    images: ['https://images.unsplash.com/photo-1519082274554-1ca37fb8abb7?w=600&q=80'],
  },
  {
    name: 'Aroma Diffuser & Humidifier', category: 'Home & Kitchen', price: 27.5, stock: 0, rating: 4.0,
    description: 'Ultrasonic diffuser with seven LED light modes and a whisper-quiet motor.',
    images: ['https://images.unsplash.com/photo-1602928321679-560bb453f190?w=600&q=80'],
  },
  {
    name: 'Organic Cotton Bed Sheet Set', category: 'Home & Kitchen', price: 54.0, stock: 32, rating: 4.7,
    description: 'Breathable, GOTS-certified organic cotton sheets that get softer with every wash.',
    images: ['https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600&q=80'],
  },
  {
    name: 'Atomic Habits (Paperback)', category: 'Books', price: 14.99, stock: 70, rating: 4.8,
    description: 'A practical guide to building good habits and breaking bad ones, one small change at a time.',
    images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&q=80'],
  },
  {
    name: 'The Pragmatic Programmer', category: 'Books', price: 34.99, stock: 18, rating: 4.7,
    description: 'Timeless lessons on software craftsmanship, from pragmatic thinking to tooling and testing.',
    images: ['https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=600&q=80'],
  },
  {
    name: 'Adjustable Yoga Mat (6mm)', category: 'Sports & Outdoors', price: 26.0, stock: 55, rating: 4.5,
    description: 'Extra-thick, non-slip yoga mat with a carrying strap, suited for yoga, pilates, and home workouts.',
    images: ['https://images.unsplash.com/photo-1601925228008-f4aecd8d2df6?w=600&q=80'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB for seeding...');

    // Wipe existing data so this script can be re-run safely
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Cart.deleteMany({}),
      Order.deleteMany({}),
    ]);
    console.log('Cleared existing collections.');

    // Categories
    // NOTE: insertMany() skips Mongoose document middleware (pre('save') hooks),
    // so the Category model's auto-slug hook never runs here. We compute the
    // slug explicitly instead of relying on the hook.
    function slugify(name) {
      return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    const categories = await Category.insertMany(
      CATEGORY_NAMES.map((name) => ({ name, slug: slugify(name) }))
    );
    const categoryMap = {};
    categories.forEach((c) => { categoryMap[c.name] = c._id; });
    console.log(`Inserted ${categories.length} categories.`);

    // Products
    const products = await Product.insertMany(
      PRODUCT_SEED.map((p) => ({
        name: p.name,
        description: p.description,
        price: p.price,
        stock: p.stock,
        rating: p.rating,
        category: categoryMap[p.category],
        images: p.images,
      }))
    );
    console.log(`Inserted ${products.length} products.`);

    // Demo user
    const userPasswordHash = await bcrypt.hash('demo1234', 10);
    const demoUser = await User.create({
      username: 'demo_user',
      email: 'demo@shopsphere.com',
      password: userPasswordHash,
      role: 'user',
      phone: '+1 555 010 0000',
      address: '123 Market Street, Springfield, USA',
    });
    await Cart.create({ user: demoUser._id, items: [] });

    // Demo admin
    const adminPasswordHash = await bcrypt.hash('admin1234', 10);
    const demoAdmin = await User.create({
      username: 'admin',
      email: 'admin@shopsphere.com',
      password: adminPasswordHash,
      role: 'admin',
    });
    await Cart.create({ user: demoAdmin._id, items: [] });

    console.log('Created demo user (demo@shopsphere.com / demo1234)');
    console.log('Created demo admin (admin@shopsphere.com / admin1234)');

    console.log('Seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
