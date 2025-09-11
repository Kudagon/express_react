// app/Interceptors/LoggingInterceptor.js
import { Interceptor } from './Interceptor.js';

export class LoggingInterceptor extends Interceptor {
  async intercept(req, res, next) {
    const start = Date.now();
    console.log(`➡️  [${new Date().toISOString()}] ${req.method} ${req.url}`, {
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    try {
      const result = await next();
      const duration = Date.now() - start;
      
      console.log(`⬅️  [${new Date().toISOString()}] ${req.method} ${req.url} completed in ${duration}ms`, {
        statusCode: res.statusCode,
        duration: `${duration}ms`
      });

      return result;
    } catch (error) {
      const duration = Date.now() - start;
      console.error(`❌ [${new Date().toISOString()}] ${req.method} ${req.url} failed in ${duration}ms`, {
        error: error.message,
        duration: `${duration}ms`
      });
      throw error;
    }
  }
}

export default LoggingInterceptor;