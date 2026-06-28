/**
 * Blocks access to a route unless the user is logged in.
 * Stores the originally requested URL so we can redirect back after login.
 */
function requireAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return next();
  }
  req.session.redirectTo = req.originalUrl;
  req.flash = { type: 'error', message: 'Please log in to continue.' };
  return res.redirect('/auth/login');
}

/**
 * Blocks access unless the logged-in user has the "admin" role.
 * Must run after requireAuth (or after a middleware that sets req.user).
 */
function requireAdmin(req, res, next) {
  if (req.session && req.session.userRole === 'admin') {
    return next();
  }
  return res.status(403).render('error', {
    title: 'Access Denied',
    message: 'You do not have permission to view this page.',
    statusCode: 403,
  });
}

/**
 * If the user is already logged in, keep them away from login/register pages.
 */
function redirectIfAuth(req, res, next) {
  if (req.session && req.session.userId) {
    return res.redirect('/');
  }
  next();
}

module.exports = { requireAuth, requireAdmin, redirectIfAuth };
