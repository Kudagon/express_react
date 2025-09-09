// app/Decorators/Injectable.js
export function Injectable() {
  return function (target) {
    Reflect.defineMetadata('injectable', true, target);
    // Store the class itself for DI
    Reflect.defineMetadata('self', target, target);
  };
}

export default Injectable;