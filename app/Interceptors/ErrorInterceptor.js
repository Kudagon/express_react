// app/Interceptors/ErrorInterceptor.js
import { Interceptor } from './Interceptor.js';

export class ErrorInterceptor extends Interceptor {
  async intercept(req, res, next) {
    try {
      return await next();
    } catch (error) {
      // Handle different error types
      if (error.isOperational) {
        // Business logic errors
        res.status(error.statusCode || 400);
        return {
          success: false,
          error: error.message,
          code: error.code
        };
      } else {
        // Unexpected errors
        console.error('Unexpected error:', error);
        res.status(500);
        return {
          success: false,
          error: 'Internal server error',
          requestId: req.id // Add request ID for tracing
        };
      }
    }
  }
}

export default ErrorInterceptor;