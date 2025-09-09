// app/Decorators/Inject.js
export function Inject(token) {
  return function (target, propertyKey, parameterIndex) {
    const injections = Reflect.getMetadata('injections', target) || [];
    injections[parameterIndex] = token;
    Reflect.defineMetadata('injections', injections, target);
  };
}

export default Inject;