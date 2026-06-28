/**
 * Lightweight "flash message" system without an extra dependency.
 * Stores one-time messages in the session, then exposes them to views
 * via res.locals, clearing them immediately after each request.
 */
function flashMessages(req, res, next) {
  res.locals.successMessage = req.session.successMessage || null;
  res.locals.errorMessage = req.session.errorMessage || null;
  delete req.session.successMessage;
  delete req.session.errorMessage;
  next();
}

function setFlash(req, type, message) {
  if (type === 'success') req.session.successMessage = message;
  if (type === 'error') req.session.errorMessage = message;
}

module.exports = { flashMessages, setFlash };
