// app/Decorators/Controller.js
export function Controller(prefix = '') {
  return function (target) {
    Reflect.defineMetadata('controller', true, target);
    Reflect.defineMetadata('prefix', prefix, target);
    // Store routes
    Reflect.defineMetadata('routes', [], target);
  };
}

export default Controller;