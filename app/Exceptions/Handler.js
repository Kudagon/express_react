export default function errorHandler(err, req, res, next) {
  // If the error class has a custom handle method
  if (typeof err.handle === 'function') {
    return err.handle(req, res, next);
  }

  // Default fallback
  return res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong',
  });
}
