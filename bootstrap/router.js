// bootstrap/router.js
import express from 'express';
import container from './container.js';

export function registerRoutes(app) {
  const controllers = Array.from(container.controllers.values());
  
  for (const controller of controllers) {
    const prefix = Reflect.getMetadata('prefix', controller.constructor) || '';
    const routes = Reflect.getMetadata('routes', controller.constructor) || [];
    
    for (const route of routes) {
      const handler = container.createHandler(controller, route.handler);
      const fullPath = `${prefix}${route.path}`;
      
      app[route.method](fullPath, handler);
      console.log(`✅ Registered ${route.method.toUpperCase()} ${fullPath}`);
    }
  }
}

export default registerRoutes;