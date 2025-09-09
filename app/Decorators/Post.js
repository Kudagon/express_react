// app/Decorators/Post.js
export function Post(path = '') {
  return function (target, propertyKey, descriptor) {
    const routes = Reflect.getMetadata('routes', target.constructor) || [];
    routes.push({
      method: 'post',
      path,
      handler: propertyKey,
      middleware: []
    });
    Reflect.defineMetadata('routes', routes, target.constructor);
  };
}

export default Post;