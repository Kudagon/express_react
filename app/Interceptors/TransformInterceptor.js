// app/Interceptors/TransformInterceptor.js
import { Interceptor } from './Interceptor.js';

export class TransformInterceptor extends Interceptor {
  async intercept(req, res, next) {
    const result = await next();
    
    // Apply transformation
    return this.transform(result, req, res);
  }

  async transform(data, req, res) {
    // Standardize response format
    return {
      success: data?.success !== false,
      data: data?.data || data,
      meta: {
        timestamp: new Date().toISOString(),
        path: req.path,
        ...(data?.meta || {})
      }
    };
  }
}

export default TransformInterceptor;