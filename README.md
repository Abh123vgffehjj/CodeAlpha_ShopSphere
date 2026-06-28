# ShopSphere

**A modern full-stack e-commerce platform built with Express.js and MongoDB.**

ShopSphere is a complete online store: browse products, search and filter, add items to a cart, check out, and track your order — plus a custom admin panel to manage products, categories, users, and orders. It's built from scratch with Node.js, Express, MongoDB, and plain HTML/CSS/JavaScript, with no frontend framework, so the whole stack is easy to read end to end.

This README assumes you have **never** used Node.js, Express, MongoDB, Git, or Render before. Every step is spelled out — if something feels too basic, feel free to skim ahead.

---

Live Demo : https://shopshpere.onrender.com

## Table of Contents

1. [Project Overview](#project-overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Folder Structure](#folder-structure)
5. [Prerequisites](#prerequisites)
6. [Installation Guide](#installation-guide-step-by-step)
7. [Admin Access](#admin-access)
8. [Render Deployment Guide](#render-deployment-guide-extremely-beginner-friendly)
9. [Live Demo](#live-demo)
10. [Screenshots](#screenshots)
11. [Troubleshooting](#troubleshooting)
12. [Future Improvements](#future-improvements)
13. [License](#license)

---

## Project Overview

ShopSphere is a **server-rendered** e-commerce website. Instead of a separate frontend (like React) talking to a separate backend API, Express renders complete HTML pages on the server using a templating language called **EJS** ("Embedded JavaScript"). This keeps the project simpler to understand for beginners: one codebase, one server, one deployment.

Under the hood:
- **Express.js** handles incoming web requests (someone visiting a page, submitting a form, clicking "Add to Cart") and decides what to do with them.
- **MongoDB** is the database where products, users, carts, and orders are permanently stored.
- **Mongoose** is a library that makes it easier to talk to MongoDB from JavaScript code, using clearly defined "schemas" (the shape of your data).
- **EJS templates** turn data (like a list of products) into the actual HTML the visitor sees in their browser.

The project follows the **MVC pattern** (Model–View–Controller):
- **Models** define what data looks like (a Product, a User, an Order...).
- **Views** are the EJS templates that turn data into HTML.
- **Controllers** contain the logic that connects the two — fetching data with a Model and handing it to a View.

---

## Features

### Shopping experience
- Modern, responsive homepage with hero banner, featured products, and categories
- Product listing with **search**, **category filtering**, **price/rating sorting**, and **pagination**
- Detailed product pages with multiple images, descriptions, stock status, and related products
- Persistent shopping cart per logged-in user (add, remove, update quantity, empty cart)
- Checkout flow with shipping address and phone number
- Order confirmation page and full order history with live order status tracking

### Accounts
- User registration and login with secure password hashing (bcrypt)
- Session-based authentication (no third-party login required)
- Editable user profile (username, phone, address)

### Admin panel
- Custom-built admin dashboard (no third-party admin library) showing key stats and low-stock alerts
- Full product management: create, edit, delete, upload images
- Category management
- User management (promote/demote admins, delete users)
- Order management with status updates (Pending → Processing → Shipped → Delivered)

### Engineering
- MVC architecture with clean separation of routes, controllers, models, and middleware
- Frontend and backend validation with clear error messages
- Security: password hashing, secure sessions, MongoDB injection protection, input sanitization
- Custom 404 and error pages
- Toast notifications and loading-friendly, mobile-responsive UI
- Pre-loaded sample data: 15 products, 5 categories, a demo user, and a demo admin

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript, EJS templates |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas, Mongoose ODM |
| Authentication | express-session, connect-mongo, bcryptjs |
| File uploads | Multer |
| Validation | express-validator |
| Security | express-mongo-sanitize, xss |
| Deployment | Render |

---

## Folder Structure

```
ShopSphere/
├── config/             # Configuration files (e.g. database connection)
│   └── db.js
├── controllers/         # Logic that handles each request (the "C" in MVC)
│   ├── adminController.js
│   ├── authController.js
│   ├── cartController.js
│   ├── homeController.js
│   ├── orderController.js
│   └── productController.js
├── middleware/          # Functions that run before your route logic
│   ├── auth.js            # Login/admin route protection
│   ├── errorHandler.js    # Catches errors and 404s
│   ├── flash.js           # One-time success/error messages
│   ├── upload.js          # Image upload handling (Multer)
│   ├── validators.js      # Form validation rules
│   └── viewLocals.js      # Makes current user/cart count available to all views
├── models/              # Defines the shape of your data (the "M" in MVC)
│   ├── Cart.js
│   ├── Category.js
│   ├── Order.js
│   ├── Product.js
│   └── User.js
├── public/              # Static files served directly to the browser
│   ├── css/style.css
│   ├── js/main.js
│   └── images/placeholder.svg
├── routes/              # Maps URLs to controller functions
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── cartRoutes.js
│   ├── checkoutRoutes.js
│   ├── index.js
│   ├── orderRoutes.js
│   ├── productRoutes.js
│   └── profileRoutes.js
├── uploads/products/    # Uploaded product images land here
├── utils/
│   └── seed.js          # Script that fills your database with sample data
├── views/               # EJS templates (the "V" in MVC)
│   ├── admin/            # Admin panel pages
│   ├── auth/             # Login, register, profile
│   ├── cart/             # Cart and checkout
│   ├── orders/           # Order history, details, confirmation
│   ├── partials/         # Reusable pieces (navbar, footer, product card...)
│   ├── products/         # Product listing and details
│   ├── 404.ejs
│   ├── error.ejs
│   ├── home.ejs
│   └── layout.ejs        # The shared page wrapper (navbar + footer)
├── .env.example          # Template for your environment variables
├── .gitignore
├── LICENSE
├── package.json
├── README.md
└── server.js             # The entry point — starts everything
```


---

## Prerequisites

You need three tools installed on your computer before starting: **Node.js**, **npm** (comes with Node.js), and **Git**.

### Installing Node.js and npm

1. Go to [nodejs.org](https://nodejs.org) and download the **LTS** (Long-Term Support) version for your operating system.
2. Run the installer and accept the default options.
3. Verify it worked by opening a terminal (Command Prompt, PowerShell, or Terminal on Mac/Linux) and typing:
   ```bash
   node -v
   npm -v
   ```
   You should see version numbers printed (e.g. `v20.11.0` and `10.2.4`). If you see "command not found," restart your terminal or computer and try again.

### Installing Git

1. Go to [git-scm.com](https://git-scm.com) and download Git for your operating system.
2. Run the installer with default options.
3. Verify it worked:
   ```bash
   git --version
   ```
   You should see something like `git version 2.43.0`.

---

## Installation Guide (Step by Step)

### Step 1 — Clone the repository

"Cloning" means downloading a copy of this project's code (and its full history) from GitHub onto your computer.

```bash
git clone <repository-url>
```

Replace `<repository-url>` with the actual URL of this repository (you'll find it under the green "Code" button on the GitHub repository page).

### Step 2 — Open the project folder

```bash
cd ShopSphere
```

`cd` means "change directory" — this moves your terminal into the project folder so the next commands run in the right place.

### Step 3 — Install dependencies

```bash
npm install
```

**What is npm?** npm (Node Package Manager) is the tool that downloads and manages all the external code libraries this project depends on (Express, Mongoose, bcrypt, etc.), so you don't have to write everything from scratch.

**What is `package.json`?** It's a file listing exactly which libraries (and which versions) this project needs. When you run `npm install`, npm reads this file and downloads everything listed.

**What is `node_modules`?** It's the folder where npm actually puts all those downloaded libraries. It's large and shouldn't be committed to Git (notice it's listed in `.gitignore`) — anyone can recreate it instantly by running `npm install`.

### Step 4 — Create your environment file

Environment variables are settings and secrets (like database passwords) that should never be hard-coded into your source code or committed to GitHub. This project reads them from a file called `.env`.

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```
   (On Windows, you can instead just duplicate `.env.example` in File Explorer and rename the copy to `.env`.)

2. Open `.env` in any text editor. You'll see:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_connection_string
   SESSION_SECRET=your_secret_key
   NODE_ENV=development
   ```

   Here's what each one means:

   | Variable | What it's for | Where it comes from |
   |---|---|---|
   | `PORT` | Which port your local server listens on | You choose — `5000` is a sensible default |
   | `MONGODB_URI` | The address (with credentials) of your database | From MongoDB Atlas — see Step 5 below |
   | `SESSION_SECRET` | A private key used to cryptographically sign login session cookies, so they can't be forged | You generate this yourself (see below) |
   | `NODE_ENV` | Tells the app whether it's running locally or in production | `development` locally, `production` on Render |

   To generate a strong `SESSION_SECRET`, run:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
   Copy the long string it prints and paste it as the value of `SESSION_SECRET`.

### Step 5 — Create a MongoDB Atlas database

MongoDB Atlas is a free, cloud-hosted version of MongoDB — you don't need to install a database on your own computer.

1. **Create an account.** Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and sign up (you can use Google/GitHub sign-in or an email).

2. **Create a free cluster.** After signing in, click "Build a Database" and choose the **free "M0" tier**. Pick any cloud provider and region close to you, then click "Create."

3. **Create a database user.** Atlas will prompt you to create a username and password for accessing the database. Write these down — you'll need the password again shortly. (This is a database login, separate from your Atlas account login.)

4. **Whitelist your IP address.** Atlas needs to know which computers are allowed to connect.
   - For local development, click "Add My Current IP Address."
   - For deploying to Render later, you'll also need to allow access from anywhere: add the entry `0.0.0.0/0` under Network Access (this means "allow any IP" — fine for a portfolio project, but be aware it's broader than ideal for a sensitive production app).

5. **Get your connection string.** Go to "Database" → click "Connect" on your cluster → choose "Drivers" → copy the connection string. It looks like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

6. **Replace the password placeholder.** Swap `<password>` with the actual database user password you created in step 3. Also add a database name before the `?`, so MongoDB knows which database inside your cluster to use:
   ```
   mongodb+srv://myuser:[email protected]/shopsphere?retryWrites=true&w=majority
   ```

7. **Paste it into your `.env` file** as the value of `MONGODB_URI`.

### Step 6 — Add sample data (recommended)

This project ships with a script that fills your empty database with 15 sample products, 5 categories, a demo user, and a demo admin account, so the site isn't empty the first time you open it.

```bash
npm run seed
```

You should see output ending in "Seeding complete!" If you see a connection error instead, double check your `MONGODB_URI` in `.env`.

> ⚠️ Running this command again will **erase and recreate** all products, categories, users, carts, and orders. Don't run it against a database you care about.

### Step 7 — Run the project

```bash
npm start
```

or, for development (automatically restarts the server when you edit a file):

```bash
npm run dev
```

**The difference:** `npm start` runs `node server.js` directly — simple and stable, what you'd use in production. `npm run dev` runs the same file through a tool called **nodemon**, which watches your files and restarts the server automatically every time you save a change, which is much more convenient while actively coding.

### Step 8 — Open it in your browser

```
http://localhost:5000
```

(Or whichever port you set in `.env`.) You should see the ShopSphere homepage.

---

## Admin Access

If you ran `npm run seed`, two demo accounts already exist:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@shopsphere.com` | `admin1234` |
| Regular user | `demo@shopsphere.com` | `demo1234` |

Log in with the admin account, then click **"Admin"** in the navigation bar (this link only appears for admin accounts) to reach `/admin`.

From the admin dashboard you can:
- **Products** — add new products (with image uploads), edit existing ones, delete them, and see live stock levels.
- **Categories** — add or remove product categories. A category can't be deleted while products still belong to it.
- **Orders** — see every order placed on the site and move it through its lifecycle: Pending → Processing → Shipped → Delivered.
- **Users** — promote a regular user to admin, demote an admin back to a regular user, or delete an account.

> To make any other existing user an admin without using the UI, you can also update them directly in MongoDB Atlas: open the `users` collection, find their document, and change `"role": "user"` to `"role": "admin"`.

---

## Render Deployment Guide (Extremely Beginner-Friendly)

[Render](https://render.com) is a cloud hosting platform with a free tier, and it can automatically redeploy your app every time you push new code to GitHub.

### Step 1 — Push your code to GitHub

If you haven't already, create a new repository on GitHub and push this project to it:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin <your-repository-url>
git push -u origin main
```

### Step 2 — Create a Render account

Go to [render.com](https://render.com) and sign up — the easiest path is to sign up directly with your GitHub account, since Render will need access to it anyway.

### Step 3 — Connect GitHub to Render

After signing in, Render will ask for permission to access your GitHub repositories. Grant it access to the ShopSphere repository (or all repositories, if you prefer).

### Step 4 — Create a Web Service

1. From the Render dashboard, click **"New +"** → **"Web Service."**
2. Select your ShopSphere repository from the list.
3. Configure it:
   - **Name:** `shopsphere` (or anything you like — this becomes part of your URL)
   - **Region:** choose one close to you
   - **Branch:** `main`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free

### Step 5 — Add environment variables

Still on the same setup screen (or under "Environment" after creating the service), add the same variables from your `.env` file:

| Key | Value |
|---|---|
| `MONGODB_URI` | Your full MongoDB Atlas connection string |
| `SESSION_SECRET` | The same secret you generated earlier (or generate a new one) |
| `NODE_ENV` | `production` |

Do **not** set `PORT` — Render assigns its own port automatically and the app already reads `process.env.PORT` with a fallback, so it works either way.

### Step 6 — Confirm MongoDB Atlas allows Render's connections

Render's servers don't have a single fixed IP address, so in MongoDB Atlas, under **Network Access**, make sure you've added `0.0.0.0/0` (allow access from anywhere) as described in Step 5 of the Installation Guide above. Without this, your deployed app won't be able to reach the database.

### Step 7 — Deploy

Click **"Create Web Service."** Render will install dependencies, start your app, and give you a live URL that looks like:
```
https://shopsphere.onrender.com
```

The first deploy can take a few minutes. Watch the build logs on the Render dashboard — if something fails, the logs will tell you why (see Troubleshooting below for common issues).

### Step 8 — Automatic deployments

From now on, every time you `git push` to the `main` branch on GitHub, Render automatically rebuilds and redeploys your app with the new code. No extra steps needed.

> **Note on the free tier:** Render's free web services "spin down" after a period of inactivity and take 30–60 seconds to "wake up" on the next request. This is normal — it's not a bug in your app.

---

## Live Demo

```
Live Demo
https://shopshpere.onrender.com
```

Replace this with your actual Render URL once deployed, so visitors to your GitHub repository can try the live application directly.

---

## Screenshots

> Add screenshots after running the app locally — open each page, take a screenshot, and drop the image files into a `/screenshots` folder, then reference them below.

| Page | Screenshot |
|---|---|
| Home | `screenshots/home.png` |
| Products | `screenshots/products.png` |
| Product Details | `screenshots/product-details.png` |
| Cart | `screenshots/cart.png` |
| Checkout | `screenshots/checkout.png` |
| Orders | `screenshots/orders.png` |
| Login | `screenshots/login.png` |
| Register | `screenshots/register.png` |
| Admin Dashboard | `screenshots/admin-dashboard.png` |

---

## Troubleshooting

**`npm install` fails or hangs**
This is usually a network issue or a corrupted cache. Try:
```bash
npm cache clean --force
npm install
```
If you're behind a corporate proxy or firewall, that can also block npm from reaching its registry.

**"MongoDB connection failed" / `MongooseServerSelectionError`**
This almost always means one of three things:
1. Your `MONGODB_URI` in `.env` has a typo, or still contains the literal text `<password>` instead of your real password.
2. Your current IP address isn't whitelisted in MongoDB Atlas under Network Access.
3. Your database user's password contains special characters (like `@` or `/`) that need to be "URL-encoded" — for example, `@` becomes `%40`. Simplify your password to avoid this if you hit it.

**"Missing environment variables" or the app crashes immediately on startup**
Double-check that a `.env` file actually exists in the project root (not just `.env.example`) and that it defines `MONGODB_URI` and `SESSION_SECRET`. If you just created it, restart the server — `.env` is only read once, at startup.

**"Port already in use" (`EADDRINUSE`)**
Something else on your computer is already using that port. Either stop that other program, or change `PORT` in your `.env` file to a different number (e.g. `5050`) and restart.

**Render deployment fails during build**
Open the build logs on the Render dashboard. The most common causes are: a missing environment variable (the app crashes on `connectDB()` because `MONGODB_URI` is unset), or a typo in the start command. Confirm your Start Command is exactly `npm start`.

**Render deployment succeeds but the live site shows a database error**
This is almost always the MongoDB Atlas Network Access whitelist — make sure `0.0.0.0/0` is added, since Render doesn't use a fixed IP address.

**Session/login issues ("I keep getting logged out" or "login doesn't seem to work")**
Make sure `SESSION_SECRET` is set and doesn't change between restarts — changing it invalidates all existing sessions. Also confirm cookies aren't being blocked by your browser (some privacy extensions block third-party or insecure cookies).

---

## Future Improvements

This project intentionally leaves some features out to stay approachable and focused on the core internship requirements. Natural next steps:

- Real payment processing (Stripe or Razorpay) instead of "place order" without payment
- Wishlist / saved items
- Product reviews and customer ratings (beyond the current static rating field)
- Discount coupons and promo codes
- Password reset via email
- Email verification on signup
- Docker support for easier local setup
- A documented REST API (for a future mobile app or separate frontend)
- Product recommendations ("customers also bought...")
- Multi-language support

---

## License

This project is licensed under the [MIT License](LICENSE) — you're free to use, modify, and distribute it, including for commercial purposes, as long as the original license is included.
