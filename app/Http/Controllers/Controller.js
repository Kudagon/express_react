// app/Http/Controllers/Controller.js
export class Controller {
  static _routes = new Map();
  static _prefix = "";

  static get routes() {
    return this._routes;
  }

  // Define GET route
  static get(path, handlerName) {
    this._addRoute("get", path, handlerName);
    return this; // make it chainable
  }

  // Define POST route
  static post(path, handlerName) {
    this._addRoute("post", path, handlerName);
    return this;
  }

  // Define PUT route
  static put(path, handlerName) {
    this._addRoute("put", path, handlerName);
    return this;
  }

  // Define DELETE route
  static delete(path, handlerName) {
    this._addRoute("delete", path, handlerName);
    return this;
  }

  // Internal helper
  static _addRoute(method, path, handlerName) {
    if (!this._routes.has(method)) {
      this._routes.set(method, {});
    }
    this._routes.get(method)[path] = handlerName;
  }

  // Prefix builder
  static prefix(prefix) {
    this._prefix = prefix;
    return this;
  }

  // Register routes with Express
  static registerRoutes(router, container) {
    this.configureRoutes();
    const controllerInstance = container.resolve(this);
    
    for (const [method, routes] of this._routes.entries()) {
      for (const [path, handlerName] of Object.entries(routes)) {
        const fullPath = `${this._prefix}${path}`;
        const handler =
          controllerInstance[handlerName].bind(controllerInstance);

        router[method](fullPath, handler);
        console.log(`✅ Registered ${method.toUpperCase()} ${fullPath}`);
      }
    }
  }

  // Helpers for responses
  success(res, data, statusCode = 200) {
    return res.status(statusCode).json({
      success: true,
      data,
    });
  }

  error(res, message, statusCode = 400) {
    return res.status(statusCode).json({
      success: false,
      error: message,
    });
  }
}

export default Controller;
