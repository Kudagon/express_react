// app/Decorators/Get.js
export function Get(path = '') {
  return function (target, propertyKey, descriptor) {
    const routes = Reflect.getMetadata('routes', target.constructor) || [];
    routes.push({
      method: 'get',
      path,
      handler: propertyKey,
      middleware: []
    });
    Reflect.defineMetadata('routes', routes, target.constructor);
  };
}

export default Get;