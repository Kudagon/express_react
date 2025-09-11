// app/Interceptors/Interceptor.js
export class Interceptor {
  /**
   * Intercept the request/response
   * @param {Request} req
   * @param {Response} res
   * @param {Function} next
   * @returns {Promise<any>}
   */
  async intercept(req, res, next) {
    return next();
  }

  /**
   * Optional: Transform response
   * @param {any} data
   * @param {Request} req
   * @param {Response} res
   * @returns {Promise<any>}
   */
  async transform(data, req, res) {
    return data;
  }
}

export default Interceptor;