// app/Decorators/Put.js
export function Put(path = '') {
  return function (target, propertyKey, descriptor) {
    const routes = Reflect.getMetadata('routes', target.constructor) || [];
    routes.push({
      method: 'put',
      path,
      handler: propertyKey,
      middleware: []
    });
    Reflect.defineMetadata('routes', routes, target.constructor);
  };
}

export default Put;