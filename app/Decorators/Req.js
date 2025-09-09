// app/Decorators/Req.js
export function Req() {
  return function (target, propertyKey, parameterIndex) {
    const parameters = Reflect.getMetadata(`parameters:${propertyKey}`, target) || [];
    parameters[parameterIndex] = { type: 'request' };
    Reflect.defineMetadata(`parameters:${propertyKey}`, parameters, target);
  };
}

export default Req;