// app/Decorators/Query.js
export function Query(key) {
  return function (target, propertyKey, parameterIndex) {
    const parameters = Reflect.getMetadata(`parameters:${propertyKey}`, target) || [];
    parameters[parameterIndex] = { type: 'query', key };
    Reflect.defineMetadata(`parameters:${propertyKey}`, parameters, target);
  };
}

export default Query;