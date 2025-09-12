// bootstrap/container.js
import "reflect-metadata";

class Container {
  constructor() {
    this.bindings = new Map();
    this.instances = new Map();
    this.tags = new Map();
    this.contextualBindings = new Map();
    this.resolving = new Set();
    this.aliases = new Map();
  }

  // Core binding methods
  bind(abstract, concrete, isSingleton = false) {
    this.bindings.set(abstract, { concrete, isSingleton });
    return this;
  }

  singleton(abstract, concrete) {
    return this.bind(abstract, concrete, true);
  }

  instance(abstract, instance) {
    this.instances.set(abstract, instance);
    this.bindings.set(abstract, { concrete: instance, isSingleton: true });
    return this;
  }

  // Interface and abstract class support
  bindInterface(interfaceName, implementation) {
    return this.bind(interfaceName, implementation);
  }

  bindAbstract(abstractClass, implementation) {
    return this.bind(abstractClass, implementation);
  }

  // Tagging system
  tag(bindings, tagName) {
    const tagged = Array.isArray(bindings) ? bindings : [bindings];
    this.tags.set(tagName, tagged);
    return this;
  }

  tagged(tagName) {
    const tagged = this.tags.get(tagName) || [];
    return tagged.map((binding) => this.resolve(binding));
  }

  // Aliasing
  alias(abstract, alias) {
    this.aliases.set(alias, abstract);
    return this;
  }

  // Contextual bindings
  when(concrete, callback) {
    this.contextualBindings.set(concrete, callback);
    return this;
  }

  // Resolution
  resolve(abstract) {
    // Handle aliases
    if (this.aliases.has(abstract)) {
      return this.resolve(this.aliases.get(abstract));
    }

    // Check for circular dependencies
    if (this.resolving.has(abstract)) {
      throw new Error(`Circular dependency detected: ${abstract}`);
    }

    this.resolving.add(abstract);

    try {
      if (this.instances.has(abstract)) {
        return this.instances.get(abstract);
      }

      const binding = this.bindings.get(abstract);

      if (!binding) {
        // Try to resolve by class reference
        if (typeof abstract === "function") {
          return this.instantiate(abstract);
        }
        throw new Error(
          `No binding found for ${this.getAbstractName(abstract)}`
        );
      }

      const { concrete, isSingleton } = binding;
      let instance;

      // Check for contextual bindings
      if (this.contextualBindings.has(abstract)) {
        const contextualFactory = this.contextualBindings.get(abstract);
        instance = contextualFactory(this);
      } else if (typeof concrete === "function") {
        // Handle factory functions
        if (concrete.length > 0) {
          // Function expects parameters (factory function)
          instance = concrete(this); // Pass container to factory
        } else {
          // Regular class constructor
          instance = this.instantiate(concrete);
        }
      } else {
        instance = concrete;
      }

      if (isSingleton) {
        this.instances.set(abstract, instance);
      }

      return instance;
    } finally {
      this.resolving.delete(abstract);
    }
  }

  make(abstract) {
    return this.resolve(abstract);
  }

  instantiate(Class) {
    try {
      const className = Class.name;

      // Method 1: Custom parameter names
      const customParamTypes =
        Reflect.getMetadata("custom:paramtypes", Class) || [];

      if (customParamTypes.length > 0) {
        const dependencies = customParamTypes.map((token) =>
          this.resolve(token)
        );
        return new Class(...dependencies);
      }

      // Method 2: Type-based resolution
      const paramTypes = Reflect.getMetadata("design:paramtypes", Class) || [];
      const dependencies = paramTypes.map((paramType, index) => {
        if (this.isPrimitiveType(paramType)) {
          return undefined;
        }

        try {
          return this.resolve(paramType);
        } catch (error) {
          throw new Error(
            `Cannot resolve parameter ${index} of ${className}. ` +
              `Type: ${paramType.name}. ` +
              `Make sure it's bound to the container.`
          );
        }
      });
      
      return new Class(...dependencies);
    } catch (error) {
      console.error(`Failed to instantiate ${Class.name}:`);
      if (Reflect.getMetadata("design:paramtypes", Class)) {
        const paramTypes = Reflect.getMetadata("design:paramtypes", Class);
        console.error(
          "Dependencies:",
          paramTypes.map((t) => t?.name || "unknown")
        );
      }
      throw new Error(`Failed to instantiate ${Class.name}: ${error.message}`);
    }
  }

  resolveWithCustomDependencies(Class, customDependencies = []) {
    if (customDependencies.length > 0) {
      const dependencies = customDependencies.map((dep) => {
        if (dep.startsWith("Model.")) {
          // return the class itself, not a new instance
          return this.bindings.get(dep).concrete;
        }
        return this.resolve(dep);
      });

      return new Class(...dependencies);
    }

    return this.instantiate(Class);
  }

  isPrimitiveType(type) {
    return (
      type === undefined ||
      [Object, String, Number, Boolean, Array, Function].includes(type) ||
      type?.name?.toLowerCase() === "string" ||
      type?.name?.toLowerCase() === "number" ||
      type?.name?.toLowerCase() === "boolean"
    );
  }

  // Utility methods
  has(abstract) {
    return this.bindings.has(abstract) || this.aliases.has(abstract);
  }

  bound(abstract) {
    return this.has(abstract);
  }

  flush() {
    this.bindings.clear();
    this.instances.clear();
    this.tags.clear();
    this.contextualBindings.clear();
    this.resolving.clear();
    this.aliases.clear();
  }

  dispose() {
    for (const instance of this.instances.values()) {
      try {
        if (typeof instance.dispose === "function") {
          instance.dispose();
        }
        if (typeof instance.destroy === "function") {
          instance.destroy();
        }
        if (typeof instance.close === "function") {
          instance.close();
        }
      } catch (error) {
        console.error("Error disposing instance:", error);
      }
    }
    this.flush();
  }

  // Production optimization: Pre-compile singletons
  compile() {
    if (process.env.NODE_ENV === "production") {
      for (const [abstract, binding] of this.bindings) {
        if (binding.isSingleton && !this.instances.has(abstract)) {
          try {
            this.resolve(abstract); // Pre-instantiate singletons
          } catch (error) {
            console.warn(
              `Failed to pre-compile ${this.getAbstractName(abstract)}:`,
              error.message
            );
          }
        }
      }
    }
  }

  // Debug and introspection
  getBindings() {
    return Array.from(this.bindings.entries());
  }

  getInstances() {
    return Array.from(this.instances.entries());
  }

  getAbstractName(abstract) {
    if (typeof abstract === "string") return abstract;
    if (typeof abstract === "function") return abstract.name;
    if (abstract && abstract.constructor) return abstract.constructor.name;
    return String(abstract);
  }

  // Health check
  healthCheck() {
    return {
      bindings: this.bindings.size,
      instances: this.instances.size,
      tags: this.tags.size,
      aliases: this.aliases.size,
      memoryUsage: process.memoryUsage(),
      status: "healthy",
    };
  }
}

// Factory function for environment-specific containers
export function createContainer() {
  const container = new Container();

  // Auto-bind the container itself
  container.instance("Container", container);
  container.instance("container", container);

  if (process.env.NODE_ENV === "production") {
    // Production-specific bindings and optimizations
    container.compile();
  }

  return container;
}

// Default export for backward compatibility
const container = createContainer();
export default container;
