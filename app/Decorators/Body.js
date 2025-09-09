// app/Decorators/Body.js
export function Body(key) {
  return function (target, propertyKey, parameterIndex) {
    const parameters = Reflect.getMetadata(`parameters:${propertyKey}`, target) || [];
    parameters[parameterIndex] = { type: 'body', key };
    Reflect.defineMetadata(`parameters:${propertyKey}`, parameters, target);
  };
}

export default Body;