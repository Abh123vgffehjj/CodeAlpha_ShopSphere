/**
 * Catches any error passed to next(err) and renders a friendly error page
 * instead of crashing the process or leaking a raw stack trace to users.
 */
function errorHandler(err, req, res, next) {
  console.error(err.stack || err);

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production'
      ? 'Something went wrong on our end. Please try again later.'
      : err.message;

  res.status(statusCode).render('error', {
    title: 'Something Went Wrong',
    message,
    statusCode,
  });
}

/**
 * Handles requests to routes that don't exist.
 */
function notFoundHandler(req, res) {
  res.status(404).render('404', { title: 'Page Not Found' });
}

module.exports = { errorHandler, notFoundHandler };
