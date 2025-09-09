// app/Decorators/Res.js
export function Res() {
  return function (target, propertyKey, parameterIndex) {
    const parameters = Reflect.getMetadata(`parameters:${propertyKey}`, target) || [];
    parameters[parameterIndex] = { type: 'response' };
    Reflect.defineMetadata(`parameters:${propertyKey}`, parameters, target);
  };
}

export default Res;