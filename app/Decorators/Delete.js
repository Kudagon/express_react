// app/Decorators/Delete.js
export function Delete(path = '') {
  return function (target, propertyKey, descriptor) {
    const routes = Reflect.getMetadata('routes', target.constructor) || [];
    routes.push({
      method: 'delete',
      path,
      handler: propertyKey,
      middleware: []
    });
    Reflect.defineMetadata('routes', routes, target.constructor);
  };
}

export default Delete;