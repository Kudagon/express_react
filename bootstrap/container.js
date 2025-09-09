// bootstrap/container.js
import 'reflect-metadata';

class Container {
  constructor() {
    this.bindings = new Map();
    this.instances = new Map();
    this.controllers = new Map();
  }

  bind(abstract, concrete, isSingleton = false) {
    this.bindings.set(abstract, { concrete, isSingleton });
  }

  singleton(abstract, concrete) {
    this.bind(abstract, concrete, true);
  }

  resolve(abstract) {
    if (this.instances.has(abstract)) {
      return this.instances.get(abstract);
    }

    const binding = this.bindings.get(abstract);

    if (!binding) {
      // Try to resolve by class reference
      if (typeof abstract === 'function') {
        return this.instantiate(abstract);
      }
      throw new Error(`No binding found for ${abstract}`);
    }

    const { concrete, isSingleton } = binding;
    let instance;

    if (typeof concrete === 'function') {
      instance = this.instantiate(concrete);
    } else {
      instance = concrete;
    }

    if (isSingleton) {
      this.instances.set(abstract, instance);
    }

    return instance;
  }

  instantiate(Class) {
    // Check for @Inject decorator metadata
    const injections = Reflect.getMetadata('injections', Class) || [];
    
    if (injections.length > 0) {
      const dependencies = injections.map(token => 
        token ? this.resolve(token) : undefined
      );
      return new Class(...dependencies);
    }

    // Fallback to design:paramtypes
    const paramTypes = Reflect.getMetadata('design:paramtypes', Class) || [];
    const dependencies = paramTypes.map((paramType) => {
      if (this.isPrimitiveType(paramType)) {
        return undefined;
      }
      return this.resolve(paramType);
    });

    return new Class(...dependencies);
  }

  isPrimitiveType(type) {
    return [Object, String, Number, Boolean, Array, Function].includes(type);
  }

  async registerControllers() {
    const controllers = Array.from(this.controllers.values());
    
    for (const controller of controllers) {
      const prefix = Reflect.getMetadata('prefix', controller.constructor) || '';
      const routes = Reflect.getMetadata('routes', controller.constructor) || [];
      
      for (const route of routes) {
        const handler = this.createHandler(controller, route.handler);
        // This would be used by a router registrar
        console.log(`Registered ${route.method.toUpperCase()} ${prefix}${route.path}`);
      }
    }
  }

  createHandler(controller, methodName) {
    return (req, res, next) => {
      const parameters = this.extractParameters(controller, methodName, req, res);
      const result = controller[methodName](...parameters);
      
      if (result instanceof Promise) {
        result.then(data => res.json(data)).catch(next);
      } else if (result !== undefined) {
        res.json(result);
      }
    };
  }

  extractParameters(controller, methodName, req, res) {
    const parameters = Reflect.getMetadata(`parameters:${methodName}`, controller) || [];
    return parameters.map(param => {
      switch (param.type) {
        case 'body': return param.key ? req.body[param.key] : req.body;
        case 'param': return param.key ? req.params[param.key] : req.params;
        case 'query': return param.key ? req.query[param.key] : req.query;
        case 'request': return req;
        case 'response': return res;
        default: return undefined;
      }
    });
  }

  has(abstract) {
    return this.bindings.has(abstract);
  }

  instance(abstract, instance) {
    this.instances.set(abstract, instance);
    this.bindings.set(abstract, { concrete: instance, isSingleton: true });
  }

  flush() {
    this.bindings.clear();
    this.instances.clear();
    this.controllers.clear();
  }
}

const container = new Container();
export default container;