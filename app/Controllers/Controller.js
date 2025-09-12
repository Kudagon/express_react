// app/Controllers/Controller.js
export class Controller {
  static _routes = new Map();
  static _prefix = "";
  static _interceptors = new Map();

  static get routes() {
    return this._routes;
  }

  // Enhanced route methods with interceptor support
  static get(path, handlerName, interceptors = []) {
    return this._addRoute("get", path, handlerName, interceptors);
  }

  static post(path, handlerName, interceptors = []) {
    return this._addRoute("post", path, handlerName, interceptors);
  }

  static put(path, handlerName, interceptors = []) {
    return this._addRoute("put", path, handlerName, interceptors);
  }

  static delete(path, handlerName, interceptors = []) {
    return this._addRoute("delete", path, handlerName, interceptors);
  }

  static _addRoute(method, path, handlerName, interceptors = []) {
    if (!this._routes.has(method)) {
      this._routes.set(method, {});
      this._interceptors.set(method, {});
    }

    this._routes.get(method)[path] = handlerName;
    this._interceptors.get(method)[path] = interceptors;
    return this; // Maintain chainability
  }

  static prefix(prefix) {
    this._prefix = prefix;
    return this;
  }

  static registerRoutes(router, container) {
    this.configureRoutes();
    const controllerInstance = container.resolve(this);

    for (const [method, routes] of this._routes.entries()) {
      for (const [path, handlerName] of Object.entries(routes)) {
        const fullPath = `${this._prefix}${path}`;
        const interceptorNames = this._interceptors.get(method)[path] || [];

        const handler = this.createHandler(
          controllerInstance,
          handlerName,
          interceptorNames,
          container
        );

        router[method](fullPath, handler);

        // console.log(
        //   `✅ ${method.toUpperCase()} ${fullPath} with ${interceptorNames.length} interceptors`
        // );
      }
    }
  }

  static createHandler(controller, handlerName, interceptorNames, container) {
    return async (req, res, next) => {
      try {
        // Resolve interceptors from container
        const interceptors = interceptorNames.map((name) => {
          console.log(`🔍 Resolving interceptor: ${name}`);
          return container.resolve(`Interceptor.${name}`);
        });

        // Create the execution chain
        const executionChain = this.buildExecutionChain(
          interceptors,
          controller,
          handlerName,
          req,
          res
        );

        // Execute the chain
        console.log(`⚡ Executing chain for ${handlerName}`);
        const result = await executionChain();

        console.log(`✅ Chain completed for ${handlerName}`);
      } catch (error) {
        console.log("❌ Error caught in createHandler:", {
          message: error.message,
          constructor: error.constructor.name,
          isOperational: error.isOperational,
          statusCode: error.statusCode,
        });
        next(error);
      }
    };
  }

  static buildExecutionChain(interceptors, controller, handlerName, req, res) {
    // The final handler (actual controller method)
    const controllerHandler = async () => {
      return await controller[handlerName](req, res);
    };

    // Wrap with interceptors (right to left)
    return interceptors.reduceRight(
      (next, interceptor) => async () => {
        return await interceptor.intercept(req, res, next);
      },
      controllerHandler
    );
  }

  static registerRoutesWithInstance(router, container, controllerInstance) {
    this.configureRoutes();

    for (const [method, routes] of this._routes.entries()) {
      for (const [path, handlerName] of Object.entries(routes)) {
        const fullPath = `${this._prefix}${path}`;
        const interceptorNames = this._interceptors.get(method)[path] || [];

        const handler = this.createHandlerWithInstance(
          controllerInstance,
          handlerName,
          interceptorNames,
          container
        );

        router[method](fullPath, handler);

        // console.log(
        //   `✅ ${method.toUpperCase()} ${fullPath} with ${interceptorNames.length} interceptors`
        // );
      }
    }
  }

  static createHandlerWithInstance(
    controllerInstance,
    handlerName,
    interceptorNames,
    container
  ) {
    return async (req, res, next) => {
      try {
        // Resolve interceptors from container
        const interceptors = interceptorNames.map((name) => {
          return container.resolve(`Interceptor.${name}`);
        });

        // Create the execution chain
        const executionChain = this.buildExecutionChain(
          interceptors,
          controllerInstance,
          handlerName,
          req,
          res
        );

        // Execute the chain
        const result = await executionChain();

        // Handle the response
        if (result && typeof res.json === "function") {
          return res.json(result);
        }
      } catch (error) {
        next(error);
      }
    };
  }

  // Response helpers (now return data instead of sending)
  success(data, statusCode = 200) {
    return {
      success: true,
      data,
      statusCode,
    };
  }

  error(message, statusCode = 400) {
    throw {
      message,
      statusCode,
      isOperational: true,
    };
  }
}

export default Controller;
