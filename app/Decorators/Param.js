// app/Decorators/Param.js
export function Param(key) {
  return function (target, propertyKey, parameterIndex) {
    const parameters = Reflect.getMetadata(`parameters:${propertyKey}`, target) || [];
    parameters[parameterIndex] = { type: 'param', key };
    Reflect.defineMetadata(`parameters:${propertyKey}`, parameters, target);
  };
}

export default Param;