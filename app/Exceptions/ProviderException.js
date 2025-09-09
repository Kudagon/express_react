// app/Exceptions/ProviderException.js
export default class ProviderException extends Error {
  constructor(message, status = 500) {
    super(message);
    this.name = 'ProviderException';
    this.status = status;
  }

  /**
   * Optional helper to render a custom page directly.
   * @param {import('express').Request} req 
   * @param {import('express').Response} res 
   * @param {import('express').NextFunction} next 
   */
  handle(req, res, next) {
    return res.status(this.status).render('errors/500', {
      title: 'Internal Server Error',
      message: this.message,
      stack: this.stack, // optionally include in dev
      error: this,       // pass the entire exception if needed
    });
  }
}
