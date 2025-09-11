export default class NotFoundException extends Error {
  constructor(message = 'Resource not found') {
    super(message);
    this.name = 'NotFoundException';
    this.status = 404;
  }

  handle(req, res, next) {
    // Render a custom 404 page
    return res.status(this.status).json({
      error: this.message
    });
  }
}
