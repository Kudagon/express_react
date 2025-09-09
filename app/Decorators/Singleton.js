// app/Decorators/Singleton.js
export function Singleton() {
  return function (target) {
    Reflect.defineMetadata('singleton', true, target);
  };
}

export default Singleton;