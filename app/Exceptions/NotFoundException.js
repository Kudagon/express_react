export default class NotFoundException extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundException';
    this.status = 404;
  }

  handle(req, res, next) {
    // Render a custom 404 page
    return res.status(this.status).render('errors/404', {
      title: 'Page Not Found',
      message: this.message,
      url: req.originalUrl,
    });
  }
}
