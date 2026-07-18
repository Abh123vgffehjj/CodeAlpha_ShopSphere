require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoSanitize = require('express-mongo-sanitize');
const methodOverride = require('method-override');
const expressLayouts = require('express-ejs-layouts');

const connectDB = require('./config/db');
const injectViewLocals = require('./middleware/viewLocals');
const { flashMessages } = require('./middleware/flash');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// ---------- Database ----------
connectDB();

// ---------- View Engine ----------
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// ---------- Body Parsing ----------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride('_method'));

// ---------- Security ----------
// Strips any keys starting with "$" or containing "." from user input
// to prevent MongoDB operator injection (e.g. { "$gt": "" }).
app.use(mongoSanitize());

// ---------- Static Files ----------
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ---------- Trust Proxy (required for Render, Heroku, and similar platforms) ----------
// Without this, Express doesn't know the request came in over HTTPS
// (the proxy terminates SSL), so secure session cookies get silently dropped.
app.set('trust proxy', 1);

// ---------- Sessions ----------
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URI,
      collectionName: 'sessions',
    }),
    cookie: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    },
  })
);

// ---------- View Locals (current user, cart count, flash messages) ----------
app.use(flashMessages);
app.use(injectViewLocals);

// ---------- Routes ----------
app.use('/', require('./routes/index'));
app.use('/auth', require('./routes/authRoutes'));
app.use('/profile', require('./routes/profileRoutes'));
app.use('/products', require('./routes/productRoutes'));
app.use('/cart', require('./routes/cartRoutes'));
app.use('/checkout', require('./routes/checkoutRoutes'));
app.use('/orders', require('./routes/orderRoutes'));
app.use('/admin', require('./routes/adminRoutes'));

// ---------- 404 + Error Handling ----------
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`ShopSphere running at http://localhost:${PORT}`);
});

module.exports = app;
